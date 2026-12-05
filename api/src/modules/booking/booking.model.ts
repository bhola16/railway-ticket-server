import type { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export type BookingStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "CANCELLED"
  | "EXPIRED";

export type PaymentStatus = "PENDING" | "PAID" | "FAILED";

export interface Booking {
  _id?: ObjectId;
  bookingReference: string;
  passengerId: string;
  passengerName: string;
  passengerEmail: string;

  scheduleId: ObjectId;
  trainId: ObjectId;
  trainName: string;
  trainNumber: string;

  origin: string;
  destination: string;
  journeyDate: string;
  departureTime: string;
  arrivalTime: string;

  className: string;
  seatCount: number;

  fare: {
    unitAmountMinor: number;
    totalAmountMinor: number;
    currency: "BDT";
  };

  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;

  createdAt: string;
  updatedAt: string;
  expiresAt: Date;
}

export const bookingCollection = db.collection<Booking>("bookings");
