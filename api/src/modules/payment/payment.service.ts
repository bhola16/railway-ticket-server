import { Long, ObjectId } from "mongodb";
import { randomUUID } from "node:crypto";
import SSLCommerzPayment from "sslcommerz-lts";

import { bookingCollection } from "../booking/booking.model.ts";
import { paymentsCollection, type Payment } from "./payment.model.ts";

interface InitiatePaymentInput {
  bookingId: string;
  phone: string;
  passengerId: string;
}

interface SSLValidationResponse {
  status?: string;
  tran_id?: string;
  val_id?: string;
  amount?: string;
  currency?: string;
  risk_level?: string;
  bank_tran_id?: string;
  card_type?: string;
}

const getSSLConfig = () => {
  const storeId = process.env.SSLCOMMERZ_STORE_ID;
  const storePassword = process.env.SSLCOMMERZ_STORE_PASSWORD;

  if (!storeId || !storePassword) {
    throw new Error("SSLCOMMERZ credentials are not configured.");
  }

  return {
    storeId,
    storePassword,
    isLive: process.env.SSLCOMMERZ_IS_LIVE === "true",
  };
};

const getSSLClient = () => {
  const config = getSSLConfig();

  return new SSLCommerzPayment(
    config.storeId,
    config.storePassword,
    config.isLive,
  );
};

const getApiUrl = () =>
  (process.env.API_PUBLIC_URL || "http://localhost:5000").replace(/\/$/, "");

const getFrontendUrl = () =>
  (process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/$/, "");

const normalizePhone = (phone: string) => {
  const cleaned = phone.replace(/[\s-]/g, "");

  if (!/^01[3-9]\d{8}$/.test(cleaned)) {
    throw new Error("Please enter a valid Bangladeshi mobile number.");
  }

  return cleaned;
};

const initiatePayment = async (input: InitiatePaymentInput) => {
  if (!ObjectId.isValid(input.bookingId)) {
    throw new Error("Invalid booking ID.");
  }

  const phone = normalizePhone(input.phone);

  const booking = await bookingCollection.findOne({
    _id: new ObjectId(input.bookingId),
    passengerId: input.passengerId,
  });

  if (!booking) {
    throw new Error("Booking not found.");
  }

  if (
    booking.bookingStatus !== "PENDING_PAYMENT" ||
    booking.paymentStatus !== "PENDING"
  ) {
    throw new Error("This booking is not awaiting payment.");
  }

  if (booking.expiresAt.getTime() <= Date.now()) {
    throw new Error("This booking has expired. Please book again.");
  }

  const amountMinor = booking.fare.totalAmountMinor;

  if (
    !Number.isSafeInteger(amountMinor) ||
    amountMinor < 1000 ||
    amountMinor > 50_000_000
  ) {
    throw new Error("Booking amount must be between BDT 10 and BDT 500,000.");
  }

  // Prevent multiple active payment sessions for the same booking.
  const existingPayment = await paymentsCollection.findOne({
    bookingId: booking._id,
    status: "PENDING",
  });

  if (existingPayment) {
    if (existingPayment.gatewayUrl) {
      return {
        paymentId: existingPayment._id,
        transactionId: existingPayment.transactionId,
        gatewayUrl: existingPayment.gatewayUrl,
      };
    }

    throw new Error("A payment attempt is already being processed.");
  }

  const transactionId = `RB-${randomUUID()}`;
  const now = new Date().toISOString();

  const payment: Payment = {
    bookingId: booking._id!,
    bookingReference: booking.bookingReference,
    passengerId: input.passengerId,
    provider: "SSLCOMMERZ",
    transactionId,
    amount: {
      amountMinor: Long.fromNumber(amountMinor),
      currency: "BDT",
    },
    phone,
    status: "PENDING",
    createdAt: now,
    updatedAt: now,
  };

  const insertResult = await paymentsCollection.insertOne(payment);

  try {
    const apiUrl = getApiUrl();

    const sslData = {
      total_amount: (amountMinor / 100).toFixed(2),
      currency: "BDT",
      tran_id: transactionId,

      success_url: `${apiUrl}/api/v1/payments/success`,
      fail_url: `${apiUrl}/api/v1/payments/fail`,
      cancel_url: `${apiUrl}/api/v1/payments/cancel`,
      ipn_url: `${apiUrl}/api/v1/payments/ipn`,

      shipping_method: "NO",
      product_name: `Railbondhu Train Ticket - ${booking.trainName}`,
      product_category: "Train Ticket",
      product_profile: "general",

      cus_name: booking.passengerName,
      cus_email: booking.passengerEmail,
      cus_add1: booking.origin,
      cus_add2: booking.destination,
      cus_city: "Dhaka",
      cus_state: "Dhaka",
      cus_postcode: "1000",
      cus_country: "Bangladesh",
      cus_phone: phone,

      ship_name: booking.passengerName,
      ship_add1: booking.origin,
      ship_add2: booking.destination,
      ship_city: "Dhaka",
      ship_state: "Dhaka",
      ship_postcode: "1000",
      ship_country: "Bangladesh",

      value_a: booking._id!.toString(),
      value_b: booking.bookingReference,
    };

    const sslResponse = await getSSLClient().init(sslData);
    // console.log("SSLCOMMERZ Gateway URL:", sslResponse.GatewayPageURL);
    if (!sslResponse.GatewayPageURL) {
      throw new Error("SSLCOMMERZ did not return a payment URL.");
    }

    await paymentsCollection.updateOne(
      { _id: insertResult.insertedId },
      {
        $set: {
          gatewayUrl: sslResponse.GatewayPageURL,
          sessionKey: sslResponse.sessionkey,
          updatedAt: new Date().toISOString(),
        },
      },
    );

    return {
      paymentId: insertResult.insertedId,
      transactionId,
      gatewayUrl: sslResponse.GatewayPageURL,
    };
  } catch (error) {
    await paymentsCollection.updateOne(
      { _id: insertResult.insertedId, status: "PENDING" },
      {
        $set: {
          status: "FAILED",
          updatedAt: new Date().toISOString(),
        },
      },
    );

    throw error;
  }
};

const validateSuccessfulTransaction = async (
  callbackData: Record<string, unknown>,
) => {
  const valId = callbackData.val_id;
  const transactionId = callbackData.tran_id;

  if (typeof valId !== "string" || typeof transactionId !== "string") {
    throw new Error("Invalid SSLCOMMERZ callback data.");
  }

  const payment = await paymentsCollection.findOne({
    transactionId,
    provider: "SSLCOMMERZ",
  });

  if (!payment) {
    throw new Error("Payment transaction not found.");
  }

  // Idempotency: an already verified payment must not be processed again.
  if (payment.status === "SUCCEEDED") {
    return {
      status: "SUCCEEDED" as const,
      bookingId: payment.bookingId.toString(),
    };
  }

  const validation = (await getSSLClient().validate({
    val_id: valId,
  })) as SSLValidationResponse;

  if (validation.status !== "VALID" && validation.status !== "VALIDATED") {
    throw new Error("SSLCOMMERZ transaction validation failed.");
  }

  if (validation.tran_id !== payment.transactionId) {
    throw new Error("Transaction ID verification failed.");
  }

  if (validation.currency !== "BDT") {
    throw new Error("Payment currency verification failed.");
  }

  const validatedAmountMinor = Math.round(Number(validation.amount) * 100);

  const expectedAmountMinor = Number(payment.amount.amountMinor);

  if (
    !Number.isSafeInteger(expectedAmountMinor) ||
    !Number.isFinite(validatedAmountMinor) ||
    validatedAmountMinor !== expectedAmountMinor
  ) {
    throw new Error("Payment amount verification failed.");
  }

  // Risky transactions must be reviewed manually.
  if (validation.risk_level === "1") {
    await paymentsCollection.updateOne(
      { _id: payment._id, status: "PENDING" },
      {
        $set: {
          status: "REVIEW_REQUIRED",
          validationId: valId,
          bankTransactionId: validation.bank_tran_id,
          cardType: validation.card_type,
          updatedAt: new Date().toISOString(),
        },
      },
    );

    return {
      status: "REVIEW_REQUIRED" as const,
      bookingId: payment.bookingId.toString(),
    };
  }

  const now = new Date();
  const nowString = now.toISOString();

  const booking = await bookingCollection.findOne({
    _id: payment.bookingId,
  });

  if (!booking) {
    throw new Error("Associated booking not found.");
  }

  if (booking.bookingStatus === "CONFIRMED") {
    throw new Error(
      "This booking is already confirmed. Please contact support to review this payment.",
    );
  }

  // Do not confirm a booking after its reservation has expired.
  if (
    booking.bookingStatus !== "PENDING_PAYMENT" ||
    booking.paymentStatus !== "PENDING" ||
    booking.expiresAt.getTime() <= now.getTime()
  ) {
    await paymentsCollection.updateOne(
      { _id: payment._id, status: "PENDING" },
      {
        $set: {
          status: "REVIEW_REQUIRED",
          validationId: valId,
          bankTransactionId: validation.bank_tran_id,
          cardType: validation.card_type,
          updatedAt: nowString,
        },
      },
    );

    return {
      status: "REVIEW_REQUIRED" as const,
      bookingId: payment.bookingId.toString(),
    };
  }

  // Only one successful transaction can confirm a pending booking.
  const bookingUpdate = await bookingCollection.updateOne(
    {
      _id: payment.bookingId,
      bookingStatus: "PENDING_PAYMENT",
      paymentStatus: "PENDING",
      expiresAt: { $gt: now },
    },
    {
      $set: {
        bookingStatus: "CONFIRMED",
        paymentStatus: "PAID",
        updatedAt: nowString,
      },
    },
  );

  if (bookingUpdate.modifiedCount !== 1) {
    await paymentsCollection.updateOne(
      { _id: payment._id, status: "PENDING" },
      {
        $set: {
          status: "REVIEW_REQUIRED",
          validationId: valId,
          updatedAt: nowString,
        },
      },
    );

    return {
      status: "REVIEW_REQUIRED" as const,
      bookingId: payment.bookingId.toString(),
    };
  }

  await paymentsCollection.updateOne(
    { _id: payment._id, status: "PENDING" },
    {
      $set: {
        status: "SUCCEEDED",
        validationId: valId,
        bankTransactionId: validation.bank_tran_id,
        cardType: validation.card_type,
        updatedAt: nowString,
      },
    },
  );

  return {
    status: "SUCCEEDED" as const,
    bookingId: payment.bookingId.toString(),
  };
};

const handleSuccessfulCallback = async (data: Record<string, unknown>) =>
  validateSuccessfulTransaction(data);

const handleIpn = async (data: Record<string, unknown>) => {
  if (data.status !== "VALID") {
    return { status: "IGNORED" as const };
  }

  return validateSuccessfulTransaction(data);
};

const handleFailedCallback = async (data: Record<string, unknown>) => {
  if (typeof data.tran_id === "string") {
    await paymentsCollection.updateOne(
      {
        transactionId: data.tran_id,
        status: "PENDING",
      },
      {
        $set: {
          status: "FAILED",
          updatedAt: new Date().toISOString(),
        },
      },
    );
  }

  return {
    redirectUrl: `${getFrontendUrl()}/payment/result?status=failed`,
  };
};

const handleCancelledCallback = async (data: Record<string, unknown>) => {
  if (typeof data.tran_id === "string") {
    await paymentsCollection.updateOne(
      {
        transactionId: data.tran_id,
        status: "PENDING",
      },
      {
        $set: {
          status: "CANCELLED",
          updatedAt: new Date().toISOString(),
        },
      },
    );
  }

  return {
    redirectUrl: `${getFrontendUrl()}/payment/result?status=cancelled`,
  };
};

const loadAllPayments = async () => {
  return paymentsCollection.find().sort({ createdAt: -1 }).toArray();
};

export default {
  initiatePayment,
  handleSuccessfulCallback,
  handleIpn,
  handleFailedCallback,
  handleCancelledCallback,
  loadAllPayments,
};
