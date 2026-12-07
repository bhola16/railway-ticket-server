import { ObjectId } from "mongodb";
import { randomUUID } from "node:crypto";
import { scheduleCollection } from "../schedule/schedule.model.ts";
import { bookingCollection, type Booking } from "./booking.model.ts";

interface CreateBookingInput {
  scheduleId: string;
  className: string;
  seatCount: number;
}

const createBooking = async (
  input: CreateBookingInput,
  passenger: {
    id: string;
    name: string;
    email: string;
  },
) => {
  if (!ObjectId.isValid(input.scheduleId)) {
    throw new Error("Invalid schedule ID.");
  }

  if (!input.className?.trim()) {
    throw new Error("Please select a seat class.");
  }

  if (
    !Number.isInteger(input.seatCount) ||
    input.seatCount < 1 ||
    input.seatCount > 100
  ) {
    throw new Error("Seat count must be between 1 and 100.");
  }

  const scheduleId = new ObjectId(input.scheduleId);

  const schedule = await scheduleCollection.findOne({
    _id: scheduleId,
  });

  if (!schedule) {
    throw new Error("Schedule not found.");
  }

  const selectedClass = schedule.classes.find(
    (item) =>
      item.name.trim().toLowerCase() === input.className.trim().toLowerCase(),
  );

  if (!selectedClass) {
    throw new Error("Selected seat class is not available.");
  }

  const availableSeats = selectedClass.capacity - selectedClass.bookedCount;

  if (availableSeats < input.seatCount) {
    throw new Error(`Only ${availableSeats} seats are available.`);
  }

  // Atomically reserve seats to prevent overbooking.
  const reservation = await scheduleCollection.updateOne(
    {
      _id: scheduleId,
      classes: {
        $elemMatch: {
          name: selectedClass.name,
          bookedCount: selectedClass.bookedCount,
          capacity: {
            $gte: selectedClass.bookedCount + input.seatCount,
          },
        },
      },
    },
    {
      $inc: {
        "classes.$.bookedCount": input.seatCount,
      },
      $set: {
        updatedAt: new Date().toISOString(),
      },
    },
  );

  if (reservation.modifiedCount !== 1) {
    throw new Error(
      "Seats are no longer available. Please refresh and try again.",
    );
  }

  const unitAmountMinor = selectedClass.fare.amountMinor;
  const totalAmountMinor = unitAmountMinor * input.seatCount;

  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  const bookingReference = randomUUID();

  const booking: Booking = {
    bookingReference,
    passengerId: passenger.id,
    passengerName: passenger.name,
    passengerEmail: passenger.email,
    scheduleId,
    trainId: schedule.trainId,
    trainName: schedule.trainName,
    trainNumber: schedule.trainNumber,
    origin: schedule.origin,
    destination: schedule.destination,
    journeyDate: schedule.journeyDate,
    departureTime: schedule.departureTime,
    arrivalTime: schedule.arrivalTime,
    className: selectedClass.name,
    seatCount: input.seatCount,
    fare: {
      unitAmountMinor,
      totalAmountMinor,
      currency: "BDT",
    },
    bookingStatus: "PENDING_PAYMENT",
    paymentStatus: "PENDING",
    expiresAt,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const result = await bookingCollection.insertOne(booking);

    return {
      ...booking,
      _id: result.insertedId,
    };
  } catch (error) {
    // Release reserved seats if booking creation fails.
    await scheduleCollection.updateOne(
      {
        _id: scheduleId,
        classes: {
          $elemMatch: {
            name: selectedClass.name,
            bookedCount: { $gte: input.seatCount },
          },
        },
      },
      {
        $inc: {
          "classes.$.bookedCount": -input.seatCount,
        },
        $set: {
          updatedAt: new Date().toISOString(),
        },
      },
    );

    throw error;
  }
};

const getMyBookings = async (passengerId: string) => {
  return bookingCollection
    .find({ passengerId })
    .sort({ createdAt: -1 })
    .toArray();
};

const getBookingById = async (bookingId: string, passengerId: string) => {
  if (!ObjectId.isValid(bookingId)) {
    throw new Error("Invalid booking ID.");
  }

  const booking = await bookingCollection.findOne({
    _id: new ObjectId(bookingId),
    passengerId,
  });

  if (!booking) {
    throw new Error("Booking not found.");
  }

  return booking;
};

const expirePendingBookings = async () => {
  const now = new Date();

  const expiredBookings = await bookingCollection
    .find({
      bookingStatus: "PENDING_PAYMENT",
      expiresAt: { $lte: now },
    })
    .toArray();

  let expiredCount = 0;

  for (const booking of expiredBookings) {
    if (!booking._id) continue;

    // Claim this booking so it cannot be processed twice.
    const claim = await bookingCollection.updateOne(
      {
        _id: booking._id,
        bookingStatus: "PENDING_PAYMENT",
        expiresAt: { $lte: now },
      },
      {
        $set: {
          bookingStatus: "EXPIRED",
          updatedAt: now.toISOString(),
        },
      },
    );

    if (claim.modifiedCount !== 1) continue;

    // Release the seats reserved by this booking.
    const release = await scheduleCollection.updateOne(
      {
        _id: booking.scheduleId,
        classes: {
          $elemMatch: {
            name: booking.className,
            bookedCount: { $gte: booking.seatCount },
          },
        },
      },
      {
        $inc: {
          "classes.$.bookedCount": -booking.seatCount,
        },
        $set: {
          updatedAt: now.toISOString(),
        },
      },
    );

    if (release.modifiedCount !== 1) {
      // Keep this booking marked EXPIRED; investigate inconsistent seat counts.
      console.error(
        `Could not release seats for expired booking ${booking._id}`,
      );
      continue;
    }

    expiredCount++;
  }

  return expiredCount;
};

const getOperatorBookings = async (operatorId: string) => {
  // Find schedules created by this operator.
  const schedules = await scheduleCollection
    .find({ createdBy: operatorId })
    .project({ _id: 1 })
    .toArray();

  if (schedules.length === 0) {
    return [];
  }

  const scheduleIds = schedules.map((schedule) => schedule._id);

  // Retrieve bookings associated with those schedules.
  return bookingCollection
    .find({
      scheduleId: { $in: scheduleIds },
    })
    .sort({ createdAt: -1 })
    .toArray();
};

export default {
  createBooking,
  getMyBookings,
  getBookingById,
  expirePendingBookings,
  getOperatorBookings,
};
