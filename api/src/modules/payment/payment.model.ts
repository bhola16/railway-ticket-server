import type { Long, ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export type PaymentProvider = "SSLCOMMERZ";

export type PaymentStatus =
  | "PENDING"
  | "SUCCEEDED"
  | "FAILED"
  | "CANCELLED"
  | "REVIEW_REQUIRED";

export type Currency = "BDT";

export interface Money {
  amountMinor: Long;
  currency: Currency;
}

export interface Payment {
  _id?: ObjectId;
  bookingId: ObjectId;
  bookingReference: string;
  passengerId: string;

  provider: PaymentProvider;
  transactionId: string;

  amount: Money;
  phone: string;

  status: PaymentStatus;

  gatewayUrl?: string;
  sessionKey?: string;
  validationId?: string;
  bankTransactionId?: string;
  cardType?: string;

  createdAt: string;
  updatedAt: string;
}

export const paymentsCollection = db.collection<Payment>("payments");

export const createPaymentIndexes = async () => {
  await paymentsCollection.createIndex(
    { transactionId: 1 },
    {
      unique: true,
      name: "unique_payment_transaction",
      partialFilterExpression: {
        transactionId: { $type: "string" },
      },
    },
  );

  await paymentsCollection.createIndex(
    { bookingId: 1, createdAt: -1 },
    { name: "booking_payment_history" },
  );

  await paymentsCollection.createIndex(
    { passengerId: 1, createdAt: -1 },
    { name: "passenger_payment_history" },
  );

  // console.log("Payment indexes created.");
};
