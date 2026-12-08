import { ObjectId, type Document } from "mongodb";
import { db } from "../../config/db.ts";

interface AdminUser extends Document {
  _id: ObjectId;
  name: string;
  email: string;
  role: "passenger" | "operator" | "admin";
  image?: string | null;
  emailVerified?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const userCollection = db.collection<AdminUser>("user");
const trainCollection = db.collection("trains");
const scheduleCollection = db.collection("schedules");
const bookingCollection = db.collection("bookings");
const paymentCollection = db.collection("payments");

const getAdminOverview = async () => {
  const [
    totalUsers,
    totalPassengers,
    totalOperators,
    totalTrains,
    totalSchedules,
    totalBookings,
    revenueResult,
    bookingStatusResults,
    recentBookings,
  ] = await Promise.all([
    userCollection.countDocuments(),
    userCollection.countDocuments({ role: "passenger" }),
    userCollection.countDocuments({ role: "operator" }),
    trainCollection.countDocuments(),
    scheduleCollection.countDocuments(),
    bookingCollection.countDocuments(),

    paymentCollection
      .aggregate([
        { $match: { status: "SUCCEEDED" } },
        {
          $group: {
            _id: null,
            totalRevenueMinor: { $sum: "$amount.amountMinor" },
          },
        },
      ])
      .toArray(),

    bookingCollection
      .aggregate([
        {
          $group: {
            _id: "$bookingStatus",
            count: { $sum: 1 },
          },
        },
      ])
      .toArray(),

    bookingCollection.find({}).sort({ createdAt: -1 }).limit(5).toArray(),
  ]);

  const bookingStatuses = {
    confirmed: 0,
    pending: 0,
    expired: 0,
    cancelled: 0,
  };

  for (const item of bookingStatusResults) {
    switch (item._id) {
      case "CONFIRMED":
        bookingStatuses.confirmed = item.count;
        break;

      case "PENDING_PAYMENT":
        bookingStatuses.pending = item.count;
        break;

      case "EXPIRED":
        bookingStatuses.expired = item.count;
        break;

      case "CANCELLED":
        bookingStatuses.cancelled = item.count;
        break;
    }
  }

  const totalRevenueMinor = Number(
    revenueResult[0]?.totalRevenueMinor?.toString() ?? 0,
  );

  return {
    totalUsers,
    totalPassengers,
    totalOperators,
    totalTrains,
    totalSchedules,
    totalBookings,
    totalRevenueMinor,
    bookingStatuses,
    recentBookings,
  };
};

const getAllUsers = async (search = "", role = "") => {
  const filter: Record<string, unknown> = {};

  if (role && ["passenger", "operator", "admin"].includes(role)) {
    filter.role = role;
  }

  if (search.trim()) {
    const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      { name: { $regex: escapedSearch, $options: "i" } },
      { email: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  const users = await userCollection
    .find(filter, {
      projection: {
        _id: 1,
        name: 1,
        email: 1,
        role: 1,
        emailVerified: 1,
        createdAt: 1,
        image: 1,
      },
    })
    .sort({ createdAt: -1 })
    .toArray();

  return users;
};

const updateUserRole = async (
  userId: string,
  role: "passenger" | "operator" | "admin",
) => {
  if (!ObjectId.isValid(userId)) {
    return null;
  }

  const userObjectId = new ObjectId(userId);

  const existingUser = await userCollection.findOne({
    _id: userObjectId,
  });

  if (!existingUser) {
    return null;
  }

  await userCollection.updateOne(
    { _id: userObjectId },
    {
      $set: {
        role,
        updatedAt: new Date(),
      },
    },
  );

  return userCollection.findOne(
    { _id: userObjectId },
    {
      projection: {
        _id: 1,
        name: 1,
        email: 1,
        image: 1,
        role: 1,
      },
    },
  );
};

const getAllTrains = async (search = "") => {
  const filter: Record<string, unknown> = {};

  if (search.trim()) {
    const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      { name: { $regex: escapedSearch, $options: "i" } },
      { trainNumber: { $regex: escapedSearch, $options: "i" } },
      { origin: { $regex: escapedSearch, $options: "i" } },
      { destination: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  return trainCollection.find(filter).sort({ createdAt: -1 }).toArray();
};

const deleteTrain = async (trainId: string) => {
  if (!ObjectId.isValid(trainId)) {
    return { success: false, message: "Invalid train ID." };
  }

  const trainObjectId = new ObjectId(trainId);

  const existingTrain = await trainCollection.findOne({
    _id: trainObjectId,
  });

  if (!existingTrain) {
    return { success: false, message: "Train not found." };
  }

  const existingSchedule = await scheduleCollection.findOne({
    trainId: trainObjectId,
  });

  if (existingSchedule) {
    return {
      success: false,
      message: "Cannot delete this train because it has existing schedules.",
    };
  }

  await trainCollection.deleteOne({ _id: trainObjectId });

  return {
    success: true,
    message: "Train deleted successfully.",
  };
};

const assignTrainToOperator = async (trainId: string, operatorId: string) => {
  if (!ObjectId.isValid(trainId) || !ObjectId.isValid(operatorId)) {
    return { success: false, message: "Invalid train or operator ID." };
  }

  const trainObjectId = new ObjectId(trainId);
  const operatorObjectId = new ObjectId(operatorId);

  const [train, operator] = await Promise.all([
    trainCollection.findOne({ _id: trainObjectId }),
    userCollection.findOne({ _id: operatorObjectId }),
  ]);

  if (!train) {
    return { success: false, message: "Train not found." };
  }

  if (!operator || operator.role !== "operator") {
    return { success: false, message: "Operator not found." };
  }

  await trainCollection.updateOne(
    { _id: trainObjectId },
    {
      $set: {
        createdBy: operatorObjectId.toString(),
        operatorEmail: operator.email,
        updatedAt: new Date().toISOString(),
      },
    },
  );

  await scheduleCollection.updateMany(
    { trainId: trainObjectId },
    {
      $set: {
        createdBy: operatorObjectId.toString(),
        operatorEmail: operator.email,
        updatedAt: new Date().toISOString(),
      },
    },
  );

  return {
    success: true,
    message: "Train assigned to operator successfully.",
  };
};

const getTrainAvailability = async (trainId: string) => {
  if (!ObjectId.isValid(trainId)) {
    return null;
  }

  const trainObjectId = new ObjectId(trainId);

  const train = await trainCollection.findOne({
    _id: trainObjectId,
  });

  if (!train) {
    return null;
  }

  const schedules = await scheduleCollection
    .find({ trainId: trainObjectId })
    .sort({ journeyDate: 1 })
    .toArray();

  const availability = schedules.map((schedule) => ({
    scheduleId: schedule._id,
    journeyDate: schedule.journeyDate,
    departureTime: schedule.departureTime,
    arrivalTime: schedule.arrivalTime,
    origin: schedule.origin,
    destination: schedule.destination,
    classes: schedule.classes.map(
      (item: { name: string; capacity: number; bookedCount: number }) => ({
        name: item.name,
        capacity: item.capacity,
        bookedCount: item.bookedCount,
        availableSeats: Math.max(0, item.capacity - item.bookedCount),
      }),
    ),
  }));

  return {
    train,
    totalSchedules: schedules.length,
    schedules: availability,
  };
};

const getAllSchedules = async (
  search = "",
  journeyDate = "",
  origin = "",
  destination = "",
) => {
  const filter: Record<string, unknown> = {};

  if (search.trim()) {
    const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      { trainName: { $regex: escapedSearch, $options: "i" } },
      { trainNumber: { $regex: escapedSearch, $options: "i" } },
      { origin: { $regex: escapedSearch, $options: "i" } },
      { destination: { $regex: escapedSearch, $options: "i" } },
      { operatorEmail: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  if (journeyDate.trim()) {
    filter.journeyDate = journeyDate.trim();
  }

  if (origin.trim()) {
    filter.origin = {
      $regex: origin.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      $options: "i",
    };
  }

  if (destination.trim()) {
    filter.destination = {
      $regex: destination.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      $options: "i",
    };
  }

  return scheduleCollection
    .find(filter)
    .sort({ journeyDate: 1, departureTime: 1 })
    .toArray();
};

const deleteSchedule = async (scheduleId: string) => {
  if (!ObjectId.isValid(scheduleId)) {
    return { success: false, message: "Invalid schedule ID." };
  }

  const scheduleObjectId = new ObjectId(scheduleId);

  const schedule = await scheduleCollection.findOne({
    _id: scheduleObjectId,
  });

  if (!schedule) {
    return { success: false, message: "Schedule not found." };
  }

  const [existingBookings, hasBookedSeats] = await Promise.all([
    bookingCollection.countDocuments({
      scheduleId: scheduleObjectId,
    }),
    Promise.resolve(
      schedule.classes.some(
        (item: { bookedCount: number }) => item.bookedCount > 0,
      ),
    ),
  ]);

  if (existingBookings > 0 || hasBookedSeats) {
    return {
      success: false,
      message:
        "Cannot delete this schedule because it has existing bookings or booked seats.",
    };
  }

  await scheduleCollection.deleteOne({
    _id: scheduleObjectId,
  });

  return {
    success: true,
    message: "Schedule deleted successfully.",
  };
};

const getScheduleAvailability = async (scheduleId: string) => {
  if (!ObjectId.isValid(scheduleId)) {
    return null;
  }

  const scheduleObjectId = new ObjectId(scheduleId);

  const schedule = await scheduleCollection.findOne({
    _id: scheduleObjectId,
  });

  if (!schedule) {
    return null;
  }

  const classes: {
    name: string;
    capacity: number;
    bookedCount: number;
    availableSeats: number;
  }[] = schedule.classes.map(
    (item: { name: string; capacity: number; bookedCount: number }) => ({
      name: item.name,
      capacity: item.capacity,
      bookedCount: item.bookedCount,
      availableSeats: Math.max(0, item.capacity - item.bookedCount),
    }),
  );

  return {
    scheduleId: schedule._id,
    trainName: schedule.trainName,
    trainNumber: schedule.trainNumber,
    origin: schedule.origin,
    destination: schedule.destination,
    journeyDate: schedule.journeyDate,
    departureTime: schedule.departureTime,
    arrivalTime: schedule.arrivalTime,
    classes,
    totalCapacity: classes.reduce(
      (total: number, item) => total + item.capacity,
      0,
    ),
    totalBookedSeats: classes.reduce(
      (total: number, item) => total + item.bookedCount,
      0,
    ),
    totalAvailableSeats: classes.reduce(
      (total: number, item) => total + item.availableSeats,
      0,
    ),
  };
};

const getScheduleBookings = async (scheduleId: string) => {
  if (!ObjectId.isValid(scheduleId)) {
    return null;
  }

  const scheduleObjectId = new ObjectId(scheduleId);

  const schedule = await scheduleCollection.findOne({
    _id: scheduleObjectId,
  });

  if (!schedule) {
    return null;
  }

  const bookings = await bookingCollection
    .find({ scheduleId: scheduleObjectId })
    .sort({ createdAt: -1 })
    .toArray();

  return {
    schedule,
    totalBookings: bookings.length,
    bookings,
  };
};

export default {
  getAdminOverview,
  getAllUsers,
  updateUserRole,
  getAllTrains,
  deleteTrain,
  assignTrainToOperator,
  getTrainAvailability,

  // Schedule Management
  getAllSchedules,
  deleteSchedule,
  getScheduleAvailability,
  getScheduleBookings,
};
