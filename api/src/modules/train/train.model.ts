import type { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export interface Train {
  _id?: ObjectId;
  name: string;
  trainNumber: string;
  image: string;
  origin: string;
  destination: string;
  timezone: "Asia/Dhaka";
  classes: string[];
  capacity: number;
  createdBy: string;
  operatorEmail: string;
  createdAt: string;
  updatedAt: string;
}

export const trainCollection = db.collection<Train>("trains");
