import type { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export interface ScheduleClass {
  name: string;
  fare: {
    amountMinor: number;
    currency: "BDT";
  };
  capacity: number;
  bookedCount: number;
}

export interface Schedule {
  _id?: ObjectId;
  trainId: ObjectId;
  trainName: string;
  trainNumber: string;
  origin: string;
  destination: string;
  journeyDate: string;
  departureTime: string;
  arrivalTime: string;
  timezone: "Asia/Dhaka";
  classes: ScheduleClass[];
  createdBy: string;
  operatorEmail: string;
  createdAt: string;
  updatedAt: string;
}

export const scheduleCollection = db.collection<Schedule>("schedules");
