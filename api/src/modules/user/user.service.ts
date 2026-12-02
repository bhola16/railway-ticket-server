import { ObjectId } from "mongodb";
import { userCollection, type User, type UserRole } from "./user.model.ts";

const loadAllUsers = async (): Promise<User[]> => {
  return userCollection
    .find(
      {},
      {
        projection: {
          name: 1,
          email: 1,
          emailVerified: 1,
          image: 1,
          role: 1,
          createdAt: 1,
          updatedAt: 1,
        },
      },
    )
    .toArray();
};

const updateUserRole = async (
  userId: string,
  role: UserRole,
  currentUserId: string,
) => {
  if (!/^[a-fA-F0-9]{24}$/.test(userId)) {
    return "not_found";
  }

  const objectId = new ObjectId(userId);

  const filter = {
    $or: [{ _id: objectId }, { _id: userId }],
  };

  const targetUser = await userCollection.findOne(filter);

  if (!targetUser) {
    return "not_found";
  }

  // Prevent an admin from changing their own role.
  if (targetUser._id.toString() === currentUserId) {
    return "self_update";
  }

  // Prevent removing the last administrator.
  if (targetUser.role === "admin" && role !== "admin") {
    const adminCount = await userCollection.countDocuments({
      role: "admin",
    });

    if (adminCount <= 1) {
      return "last_admin";
    }
  }

  await userCollection.updateOne(filter, {
    $set: {
      role,
      updatedAt: new Date(),
    },
  });

  return "updated";
};

export default {
  loadAllUsers,
  updateUserRole,
};
