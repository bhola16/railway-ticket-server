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
    res.status(403).send({
      success: false,
      message: "Passenger permission required.",
    });
    return;
  }

  next();
};

bookingRouter.use(requireAuth, requirePassenger);

bookingRouter.post("/", bookingController.createBooking);
bookingRouter.get("/my", bookingController.getMyBookings);
bookingRouter.get("/:id", bookingController.getBookingById);
