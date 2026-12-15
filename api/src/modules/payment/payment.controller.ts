/// <reference path="../../types/sslcommerz-lts.d.ts" />

import type { Request, Response } from "express";
import SSLCommerzPayment from "sslcommerz-lts";
import paymentService from "./payment.service.ts";

const initiatePayment = async (req: Request, res: Response) => {
  try {
    const { bookingId, phone } = req.body;

    const payment = await paymentService.initiatePayment({
      bookingId,
      phone,
      passengerId: req.user!.id,
    });

    res.status(200).json({
      success: true,
      message: "Payment initiated successfully.",
      data: {
        gatewayUrl: payment.gatewayUrl,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Payment initialization failed.",
    });
  }
};

const getSSLCz = () => {
  const sslcz = new SSLCommerzPayment(
    process.env.SSLCOMMERZ_STORE_ID as string,
    process.env.SSLCOMMERZ_STORE_PASSWORD as string,
    process.env.SSLCOMMERZ_STORE_IS_LIVE === "true" ? true : false,
  );
  return sslcz;
};


const handleSuccess = async (req: Request, res: Response) => {
  const frontendUrl = (
    process.env.FRONTEND_URL || "http://localhost:3000"
  ).replace(/\/$/, "");

  try {
    const callbackData = {
      ...req.query,
      ...req.body,
    };

    // console.log("SSLCOMMERZ Success Callback:", callbackData);

    const result = await paymentService.handleSuccessfulCallback(
      callbackData as Record<string, unknown>,
    );

    const status = result.status.toLowerCase();

    return res.redirect(
      303,
      `${frontendUrl}/payment/result?status=${encodeURIComponent(status)}&bookingId=${encodeURIComponent(result.bookingId)}`,
    );
  } catch (error) {
    console.error("SSLCOMMERZ verification error:", error);

    return res.redirect(
      303,
      `${frontendUrl}/payment/result?status=verification_failed`,
    );
  }
};


const handleIpn = async (req: Request, res: Response) => {
  try {
    const result = await paymentService.handleIpn(
      req.body as Record<string, unknown>,
    );

    res.status(200).send({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("SSLCOMMERZ IPN error:", error);

    res.status(400).send({
      success: false,
      message: "IPN processing failed.",
    });
  }
};

const handleFail = async (req: Request, res: Response) => {
  const result = await paymentService.handleFailedCallback({
    ...req.query,
    ...req.body,
  });

  res.redirect(303, result.redirectUrl);
};

const handleCancel = async (req: Request, res: Response) => {
  const result = await paymentService.handleCancelledCallback({
    ...req.query,
    ...req.body,
  });

  res.redirect(303, result.redirectUrl);
};

const getAllPayments = async (_req: Request, res: Response) => {
  try {
    const payments = await paymentService.loadAllPayments();

    res.status(200).send({
      success: true,
      data: payments,
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to load payments.",
    });
  }
};

export default {
  initiatePayment,
  handleSuccess,
  handleIpn,
  handleFail,
  handleCancel,
  getAllPayments,
};
