import { scheduleCollection } from "../schedule/schedule.model.ts";
import type { Schedule } from "../schedule/schedule.model.ts";

type AvailableSchedule = Omit<Schedule, "classes"> & {
  classes: (Schedule["classes"][number] & {
    availableSeats: number;
    isAvailable: boolean;
  })[];
};

const addAvailability = (schedule: Schedule): AvailableSchedule => ({
  ...schedule,
  classes: schedule.classes.map((item) => {
    const availableSeats = item.capacity - item.bookedCount;

    return {
      ...item,
      availableSeats,
      isAvailable: availableSeats > 0,
    };
  }),
});

// Get all upcoming schedules
export const getAllUpcomingSchedules = async () => {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
  }).format(new Date());

  const schedules = await scheduleCollection
    .find({ journeyDate: { $gte: today } })
    .sort({ journeyDate: 1, departureTime: 1 })
    .toArray();

  return schedules
    .map(addAvailability)
    .filter((schedule) => schedule.classes.some((item) => item.isAvailable));
};

// Search schedules by route and date
export const searchSchedules = async (input: {
  origin: string;
  destination: string;
  journeyDate: string;
}) => {
  const { origin, destination, journeyDate } = input;

  if (!origin.trim() || !destination.trim() || !journeyDate.trim()) {
    throw new Error("Origin, destination and journey date are required.");
  }

  if (origin.trim().toLowerCase() === destination.trim().toLowerCase()) {
    throw new Error("Origin and destination cannot be the same.");
  }

  const schedules = await scheduleCollection
    .find({
      origin: { $regex: `^${escapeRegex(origin.trim())}$`, $options: "i" },
      destination: {
        $regex: `^${escapeRegex(destination.trim())}$`,
        $options: "i",
      },
      journeyDate,
    })
    .sort({ departureTime: 1 })
    .toArray();

  return schedules
    .map(addAvailability)
    .filter((schedule) => schedule.classes.some((item) => item.isAvailable));
};

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
