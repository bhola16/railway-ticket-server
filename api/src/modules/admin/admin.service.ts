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

export default {
  getAdminOverview,
  getAllUsers,
  updateUserRole,
};
