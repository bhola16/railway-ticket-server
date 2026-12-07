import { ObjectId } from "mongodb";
import { bookingCollection } from "../booking/booking.model.ts";
import { trainCollection } from "../train/train.model.ts";
import {
  scheduleCollection,
  type Schedule,
  type ScheduleClass,
} from "./schedule.model.ts";
interface CreateScheduleInput {
  trainId: string;
  journeyDate: string;
  departureTime: string;
  arrivalTime: string;
  classes: Omit<ScheduleClass, "bookedCount">[];
}

type UpdateScheduleInput = Partial<Omit<CreateScheduleInput, "trainId">>;

const findOperatorTrain = async (
  trainId: string,
  operatorId: string,
  operatorEmail: string,
) => {
  if (!ObjectId.isValid(trainId)) {
    throw new Error("Invalid train ID.");
  }

  const train = await trainCollection.findOne({
    _id: new ObjectId(trainId),
    $or: [
      { createdBy: operatorId },
      { operatorEmail: operatorEmail.toLowerCase() },
    ],
  });

  if (!train) {
    throw new Error("Train not found or you are not authorized.");
  }

  return train;
};

const validateDate = (journeyDate: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(journeyDate)) {
    throw new Error("Journey date must use YYYY-MM-DD format.");
  }

  const date = new Date(`${journeyDate}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== journeyDate
  ) {
    throw new Error("Invalid journey date.");
  }
};

const validateTime = (time: string) => {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
};

const validateClasses = (
  classes: CreateScheduleInput["classes"],
  trainCapacity: number,
  existingClasses: ScheduleClass[] = [],
) => {
  if (!Array.isArray(classes) || classes.length === 0) {
    throw new Error("At least one seat class is required.");
  }

  const names = classes.map((item) => item.name?.trim().toLowerCase());

  if (names.some((name) => !name) || new Set(names).size !== names.length) {
    throw new Error("Class names must be unique and non-empty.");
  }

  let totalCapacity = 0;

  for (const item of classes) {
    if (!Number.isInteger(item.capacity) || item.capacity <= 0) {
      throw new Error("Class capacity must be a positive integer.");
    }

    if (
      !Number.isInteger(item.fare?.amountMinor) ||
      item.fare.amountMinor < 0 ||
      item.fare.currency !== "BDT"
    ) {
      throw new Error("Invalid class fare. Use BDT amountMinor.");
    }

    const oldClass = existingClasses.find(
      (oldItem) =>
        oldItem.name.trim().toLowerCase() === item.name.trim().toLowerCase(),
    );

    const bookedCount = oldClass?.bookedCount ?? 0;

    if (item.capacity < bookedCount) {
      throw new Error(`${item.name} already has ${bookedCount} booked seats.`);
    }

    totalCapacity += item.capacity;
  }

  if (totalCapacity > trainCapacity) {
    throw new Error(
      `Total class capacity cannot exceed train capacity (${trainCapacity}).`,
    );
  }
};

const getOperatorSchedules = async (operatorId: string) => {
  return scheduleCollection
    .find({ createdBy: operatorId })
    .sort({ journeyDate: 1, departureTime: 1 })
    .toArray();
};

const createSchedule = async (
  input: CreateScheduleInput,
  operatorId: string,
  operatorEmail: string,
) => {
  const train = await findOperatorTrain(
    input.trainId,
    operatorId,
    operatorEmail,
  );

  validateDate(input.journeyDate);

  if (!validateTime(input.departureTime) || !validateTime(input.arrivalTime)) {
    throw new Error("Times must use HH:mm format.");
  }

  validateClasses(input.classes, train.capacity);

  const now = new Date().toISOString();

  const schedule: Schedule = {
    trainId: train._id,
    trainName: train.name,
    trainNumber: train.trainNumber,
    origin: train.origin,
    destination: train.destination,
    journeyDate: input.journeyDate,
    departureTime: input.departureTime,
    arrivalTime: input.arrivalTime,
    timezone: "Asia/Dhaka",
    classes: input.classes.map((item) => ({
      ...item,
      name: item.name.trim(),
      fare: {
        amountMinor: item.fare.amountMinor,
        currency: "BDT",
      },
      bookedCount: 0,
    })),
    createdBy: operatorId,
    operatorEmail: operatorEmail.toLowerCase(),
    createdAt: now,
    updatedAt: now,
  };

  try {
    const result = await scheduleCollection.insertOne(schedule);

    return {
      ...schedule,
      _id: result.insertedId,
    };
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new Error("A schedule already exists for this train and date.");
    }

    throw error;
  }
};

const updateSchedule = async (
  scheduleId: string,
  operatorId: string,
  input: UpdateScheduleInput,
) => {
  if (!ObjectId.isValid(scheduleId)) {
    throw new Error("Invalid schedule ID.");
  }

  const existing = await scheduleCollection.findOne({
    _id: new ObjectId(scheduleId),
    createdBy: operatorId,
  });

  if (!existing) {
    throw new Error("Schedule not found or unauthorized.");
  }

  // Prevent changing journey date after bookings exist.
  if (
    input.journeyDate !== undefined &&
    input.journeyDate !== existing.journeyDate
  ) {
    const hasBookings = await bookingCollection.findOne({
      scheduleId: existing._id,
    });

    if (hasBookings) {
      throw new Error(
        "Cannot change journey date because this schedule already has bookings.",
      );
    }
  }

  if (input.journeyDate !== undefined) {
    validateDate(input.journeyDate);
  }

  if (input.departureTime !== undefined && !validateTime(input.departureTime)) {
    throw new Error("Departure time must use HH:mm format.");
  }

  if (input.arrivalTime !== undefined && !validateTime(input.arrivalTime)) {
    throw new Error("Arrival time must use HH:mm format.");
  }

  let updatedClasses: ScheduleClass[] | undefined;

  if (input.classes !== undefined) {
    // Prevent removing classes that already have booked seats.
    for (const oldClass of existing.classes) {
      const stillExists = input.classes.some(
        (item) =>
          item.name.trim().toLowerCase() === oldClass.name.trim().toLowerCase(),
      );

      if (!stillExists && oldClass.bookedCount > 0) {
        throw new Error(
          `Cannot remove ${oldClass.name} because it has booked seats.`,
        );
      }
    }

    const train = await trainCollection.findOne({
      _id: existing.trainId,
    });

    if (!train) {
      throw new Error("Associated train not found.");
    }

    validateClasses(input.classes, train.capacity, existing.classes);

    updatedClasses = input.classes.map((item) => {
      const oldClass = existing.classes.find(
        (oldItem) =>
          oldItem.name.trim().toLowerCase() === item.name.trim().toLowerCase(),
      );

      return {
        ...item,
        name: item.name.trim(),
        fare: {
          amountMinor: item.fare.amountMinor,
          currency: "BDT",
        },
        bookedCount: oldClass?.bookedCount ?? 0,
      };
    });
  }

  const updateFields = {
    ...(input.journeyDate !== undefined && {
      journeyDate: input.journeyDate,
    }),
    ...(input.departureTime !== undefined && {
      departureTime: input.departureTime,
    }),
    ...(input.arrivalTime !== undefined && {
      arrivalTime: input.arrivalTime,
    }),
    ...(updatedClasses !== undefined && {
      classes: updatedClasses,
    }),
    updatedAt: new Date().toISOString(),
  };

  const newJourneyDate = input.journeyDate ?? existing.journeyDate;

  if (newJourneyDate !== existing.journeyDate) {
    const duplicate = await scheduleCollection.findOne({
      _id: { $ne: existing._id },
      trainId: existing.trainId,
      journeyDate: newJourneyDate,
    });

    if (duplicate) {
      throw new Error("A schedule already exists for this train and date.");
    }
  }

  try {
    const result = await scheduleCollection.findOneAndUpdate(
      {
        _id: existing._id,
        createdBy: operatorId,
      },
      { $set: updateFields },
      { returnDocument: "after" },
    );

    return result;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new Error("A schedule already exists for this train and date.");
    }

    throw error;
  }
};

const deleteSchedule = async (scheduleId: string, operatorId: string) => {
  if (!ObjectId.isValid(scheduleId)) {
    throw new Error("Invalid schedule ID.");
  }

  const result = await scheduleCollection.deleteOne({
    _id: new ObjectId(scheduleId),
    createdBy: operatorId,
  });

  if (result.deletedCount === 0) {
    throw new Error("Schedule not found or unauthorized.");
  }

  return result;
};

// Get booking statistics for all schedules owned by an operator
const getScheduleBookingSummary = async (operatorId: string) => {
  const schedules = await getOperatorSchedules(operatorId);

  if (schedules.length === 0) {
    return [];
  }

  const scheduleIds = schedules.map((schedule) => schedule._id!);

  const bookingStats = await bookingCollection
    .aggregate([
      {
        $match: {
          scheduleId: { $in: scheduleIds },
        },
      },
      {
        $group: {
          _id: "$scheduleId",
          totalBookings: { $sum: 1 },
          confirmed: {
            $sum: {
              $cond: [{ $eq: ["$bookingStatus", "CONFIRMED"] }, 1, 0],
            },
          },
          pending: {
            $sum: {
              $cond: [{ $eq: ["$bookingStatus", "PENDING_PAYMENT"] }, 1, 0],
            },
          },
          expired: {
            $sum: {
              $cond: [{ $eq: ["$bookingStatus", "EXPIRED"] }, 1, 0],
            },
          },
          cancelled: {
            $sum: {
              $cond: [{ $eq: ["$bookingStatus", "CANCELLED"] }, 1, 0],
            },
          },
        },
      },
    ])
    .toArray();

  const statsMap = new Map(
    bookingStats.map((item) => [item._id.toString(), item]),
  );

  return schedules.map((schedule) => ({
    ...schedule,
    bookingSummary: statsMap.get(schedule._id!.toString()) ?? {
      totalBookings: 0,
      confirmed: 0,
      pending: 0,
      expired: 0,
      cancelled: 0,
    },
  }));
};

// Get individual bookings for one operator-owned schedule
const getScheduleBookings = async (scheduleId: string, operatorId: string) => {
  if (!ObjectId.isValid(scheduleId)) {
    throw new Error("Invalid schedule ID.");
  }

  const schedule = await scheduleCollection.findOne({
    _id: new ObjectId(scheduleId),
    createdBy: operatorId,
  });

  if (!schedule) {
    throw new Error("Schedule not found or unauthorized.");
  }

  return bookingCollection
    .find({ scheduleId: new ObjectId(scheduleId) })
    .sort({ createdAt: -1 })
    .toArray();
};

export default {
  getOperatorSchedules,
  getScheduleBookingSummary,
  getScheduleBookings,
  createSchedule,
  updateSchedule,
  deleteSchedule,
};
