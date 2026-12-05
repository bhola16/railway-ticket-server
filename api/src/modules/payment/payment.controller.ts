import type { Request, Response } from "express";
import paymentService from "./payment.service.ts";

const initiatePayment = async (req: Request, res: Response) => {
  try {
    const { bookingId, phone } = req.body;

    if (typeof bookingId !== "string" || typeof phone !== "string") {
      res.status(400).send({
        success: false,
        message: "Booking ID and phone number are required.",
      });
      return;
    }

    const result = await paymentService.initiatePayment({
      bookingId,
      phone,
      passengerId: req.user!.id,
    });

    res.status(200).send({
      success: true,
      message: "Payment session created.",
      data: result,
    });
  } catch (error) {
    res.status(400).send({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to initiate payment.",
    });
  }
};

const handleSuccess = async (req: Request, res: Response) => {
  try {
    const result = await paymentService.handleSuccessfulCallback(
      req.body as Record<string, unknown>,
    );

    const frontendUrl = (
      process.env.FRONTEND_URL || "http://localhost:3000"
    ).replace(/\/$/, "");

    res.redirect(
      303,
      `${frontendUrl}/payment/result?status=${result.status.toLowerCase()}&bookingId=${result.bookingId}`,
    );
  } catch (error) {
    console.error("SSLCOMMERZ success callback error:", error);

    const frontendUrl = (
      process.env.FRONTEND_URL || "http://localhost:3000"
    ).replace(/\/$/, "");

    res.redirect(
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
