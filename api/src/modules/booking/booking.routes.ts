import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware.ts";
import bookingController from "./booking.controller.ts";

export const bookingRouter = Router();

const requirePassenger = (
  req: import("express").Request,
  res: import("express").Response,
  next: import("express").NextFunction,
) => {
  if (req.user?.role !== "passenger") {
    res.status(403).json({
      success: false,
      message: "Passenger permission required.",
    });
    return;
  }

  next();
};

const requireOperator = (
  req: import("express").Request,
  res: import("express").Response,
  next: import("express").NextFunction,
) => {
  if (req.user?.role !== "operator") {
    res.status(403).json({
      success: false,
      message: "Operator permission required.",
    });
    return;
  }

  next();
};
bookingRouter.use(requireAuth);

// Passenger routes
bookingRouter.post("/", requirePassenger, bookingController.createBooking);
bookingRouter.get("/my", requirePassenger, bookingController.getMyBookings);

// Operator route — must be before /:id
bookingRouter.get(
  "/operator",
  requireOperator,
  bookingController.getOperatorBookings,
);

// Passenger booking details
bookingRouter.get("/:id", requirePassenger, bookingController.getBookingById);