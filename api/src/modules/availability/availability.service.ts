import { scheduleCollection } from "../schedule/schedule.model.ts";

interface SearchAvailabilityInput {
  origin: string;
  destination: string;
  journeyDate: string;
}

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const validateSearchInput = (input: SearchAvailabilityInput) => {
  if (!input.origin.trim() || !input.destination.trim()) {
    throw new Error("Origin and destination are required.");
  }

  if (
    input.origin.trim().toLowerCase() === input.destination.trim().toLowerCase()
  ) {
    throw new Error("Origin and destination cannot be the same.");
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.journeyDate)) {
    throw new Error("Journey date must use YYYY-MM-DD format.");
  }

  const date = new Date(`${input.journeyDate}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== input.journeyDate
  ) {
    throw new Error("Invalid journey date.");
  }
};

const searchSchedules = async (input: SearchAvailabilityInput) => {
  validateSearchInput(input);

  const schedules = await scheduleCollection
    .find({
      origin: {
        $regex: `^${escapeRegex(input.origin.trim())}$`,
        $options: "i",
      },
      destination: {
        $regex: `^${escapeRegex(input.destination.trim())}$`,
        $options: "i",
      },
      journeyDate: input.journeyDate,
    })
    .sort({ departureTime: 1 })
    .toArray();

  return schedules
    .map((schedule) => ({
      _id: schedule._id,
      trainId: schedule.trainId,
      trainName: schedule.trainName,
      trainNumber: schedule.trainNumber,
      origin: schedule.origin,
      destination: schedule.destination,
      journeyDate: schedule.journeyDate,
      departureTime: schedule.departureTime,
      arrivalTime: schedule.arrivalTime,
      timezone: schedule.timezone,
      classes: schedule.classes.map((seatClass) => {
        const availableSeats = Math.max(
          0,
          seatClass.capacity - seatClass.bookedCount,
        );

        return {
          name: seatClass.name,
          fare: seatClass.fare,
          capacity: seatClass.capacity,
          bookedCount: seatClass.bookedCount,
          availableSeats,
          isAvailable: availableSeats > 0,
        };
      }),
    }))
    .filter((schedule) =>
      schedule.classes.some((seatClass) => seatClass.isAvailable),
    );
};

export default {
  searchSchedules,
};
