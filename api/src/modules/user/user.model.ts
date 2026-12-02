import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export type UserRole = "passenger" | "operator" | "admin";

export interface User {
  _id: ObjectId | string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export const userCollection = db.collection<User>("user");
