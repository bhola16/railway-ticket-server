import type { Request, Response } from "express";
import bookingService from "./booking.service.ts";

const createBooking = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).send({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
      return;
    }

    const booking = await bookingService.createBooking(req.body, {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
    });

    res.status(201).send({
      success: true,
      message: "Booking created successfully.",
      data: booking,
    });
  } catch (error) {
    res.status(400).send({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to create booking.",
    });
  }
};

const getMyBookings = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).send({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
      return;
    }

    const bookings = await bookingService.getMyBookings(req.user.id);

    res.status(200).send({
      success: true,
      total: bookings.length,
      data: bookings,
    });
  } catch {
    res.status(500).send({
      success: false,
      message: "Failed to retrieve your bookings.",
    });
  }
};

const getBookingById = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).send({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
      return;
    }

    const booking = await bookingService.getBookingById(
      String(req.params.id),
      req.user.id,
    );

    res.status(200).send({
      success: true,
      data: booking,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to retrieve booking.";

    const status = message === "Booking not found." ? 404 : 400;

    res.status(status).send({
      success: false,
      message,
    });
  }
};

// Operator: retrieve bookings for the operator's own schedules.
const getOperatorBookings = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).send({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
      return;
    }

    const bookings = await bookingService.getOperatorBookings(req.user.id);

    res.status(200).send({
      success: true,
      total: bookings.length,
      data: bookings,
    });
  } catch (error) {
    console.error("Get operator bookings error:", error);

    res.status(500).send({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve operator bookings.",
    });
  }
};

export default {
  createBooking,
  getMyBookings,
  getBookingById,
  getOperatorBookings,
};
