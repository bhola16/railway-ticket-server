import {
  Router,
  type Request,
  type Response,
  type NextFunction,
} from "express";

import { requireAuth, requireAdmin } from "../../middleware/auth.middleware.ts";
import paymentController from "./payment.controller.ts";

export const paymentRouter = Router();

const requirePassenger = (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.role !== "passenger") {
    res.status(403).send({
      success: false,
      message: "Passenger permission required.",
    });
    return;
  }

  next();
};

// Admin payment history
paymentRouter.get(
  "/",
  requireAuth,
  requireAdmin,
  paymentController.getAllPayments,
);

// Passenger payment initiation
paymentRouter.post(
  "/init",
  requireAuth,
  requirePassenger,
  paymentController.initiatePayment,
);

// SSLCOMMERZ callbacks
paymentRouter.post("/success", paymentController.handleSuccess);
paymentRouter.post("/fail", paymentController.handleFail);
paymentRouter.post("/cancel", paymentController.handleCancel);
paymentRouter.post("/ipn", paymentController.handleIpn);

// GET support for gateway/browser callback compatibility
paymentRouter.get("/success", paymentController.handleSuccess);
paymentRouter.get("/fail", paymentController.handleFail);
paymentRouter.get("/cancel", paymentController.handleCancel);
