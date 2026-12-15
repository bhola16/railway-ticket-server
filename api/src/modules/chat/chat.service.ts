import { bookingCollection } from "../booking/booking.model.ts";
import { trainCollection } from "../train/train.model.ts";
import { scheduleCollection } from "../schedule/schedule.model.ts";
import type { Filter } from "mongodb";
import type { Schedule } from "../schedule/schedule.model.ts";

interface BookingQueryOptions {
  trainNumber?: string;
  bookingReference?: string;
  limit?: number;
}

interface ScheduleQueryOptions {
  origin?: string;
  destination?: string;
  journeyDate?: string;
  trainNumber?: string;
  trainName?: string;
  limit?: number;
}

const getDhakaDate = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeLimit = (limit?: number, defaultLimit = 10) =>
  Math.min(Math.max(Math.floor(limit ?? defaultLimit), 1), 50);

// Get authenticated passenger's bookings
export const getMyBookings = async (
  passengerId: string,
  options: BookingQueryOptions = {},
) => {
  const filter: Record<string, unknown> = {
    passengerId,
  };

  if (options.trainNumber) {
    filter.trainNumber = options.trainNumber;
  }

  if (options.bookingReference) {
    filter.bookingReference = options.bookingReference;
  }

  const bookings = await bookingCollection
    .find(filter)
    .sort({ createdAt: -1 })
    .limit(normalizeLimit(options.limit))
    .toArray();

  return bookings.map((booking) => ({
    bookingReference: booking.bookingReference,
    trainName: booking.trainName,
    trainNumber: booking.trainNumber,
    origin: booking.origin,
    destination: booking.destination,
    journeyDate: booking.journeyDate,
    departureTime: booking.departureTime,
    arrivalTime: booking.arrivalTime,
    className: booking.className,
    seatCount: booking.seatCount,
    totalAmount: booking.fare.totalAmountMinor / 100,
    currency: booking.fare.currency,
    bookingStatus: booking.bookingStatus,
    paymentStatus: booking.paymentStatus,
    createdAt: booking.createdAt,
  }));
};

// Search train schedules
export const searchTrainSchedules = async (
  options: ScheduleQueryOptions = {},
) => {
  const filter: Filter<Schedule> = {};

  // Search by departure station
  if (options.origin) {
    filter.origin = {
      $regex: `^${escapeRegex(options.origin.trim())}$`,
      $options: "i",
    };
  }

  // Search by destination station
  if (options.destination) {
    filter.destination = {
      $regex: `^${escapeRegex(options.destination.trim())}$`,
      $options: "i",
    };
  }

  // Search by journey date
  if (options.journeyDate) {
    filter.journeyDate = options.journeyDate;
  } else {
    // Exclude past schedules when no date is provided
    filter.journeyDate = {
      $gte: getDhakaDate(),
    };
  }

  // Search by train number
  if (options.trainNumber) {
    filter.trainNumber = options.trainNumber.trim();
  }

  // Search by train name
  if (options.trainName) {
    filter.trainName = {
      $regex: escapeRegex(options.trainName.trim()),
      $options: "i",
    };
  }

  const schedules = await scheduleCollection
    .find(filter)
    .sort({ journeyDate: 1, departureTime: 1 })
    .limit(normalizeLimit(options.limit))
    .toArray();

  return schedules.map((schedule) => ({
    trainName: schedule.trainName,
    trainNumber: schedule.trainNumber,
    origin: schedule.origin,
    destination: schedule.destination,
    journeyDate: schedule.journeyDate,
    departureTime: schedule.departureTime,
    arrivalTime: schedule.arrivalTime,
    timezone: schedule.timezone,
    classes: schedule.classes.map((item) => ({
      name: item.name,
      fare: item.fare.amountMinor / 100,
      currency: item.fare.currency,
      capacity: item.capacity,
      bookedCount: item.bookedCount,
      availableSeats: Math.max(0, item.capacity - item.bookedCount),
    })),
  }));
};

// Get upcoming train schedules
export const getUpcomingSchedules = async (limit?: number) => {
  return searchTrainSchedules({
    limit: normalizeLimit(limit),
  });
};

// Get train details and its upcoming schedules
export const getTrainDetails = async (identifier: string) => {
  const value = identifier.trim();

  const train = await trainCollection.findOne({
    $or: [
      {
        trainNumber: value,
      },
      {
        name: {
          $regex: `^${escapeRegex(value)}$`,
          $options: "i",
        },
      },
    ],
  });

  if (!train) {
    return null;
  }

  const schedules = train._id
    ? await searchTrainSchedules({
        trainNumber: train.trainNumber,
        limit: 10,
      })
    : [];

  return {
    train: {
      name: train.name,
      trainNumber: train.trainNumber,
      origin: train.origin,
      destination: train.destination,
      timezone: train.timezone,
      classes: train.classes,
      capacity: train.capacity,
    },
    upcomingSchedules: schedules,
  };
};
