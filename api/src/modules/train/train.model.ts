import { db } from "../../config/db.ts";

export interface Train {
  _id: string;
  name: string;
  trainNumber: string;

  origin: string;
  destination: string;

  departureTime: string;
  arrivalTime: string;
  timezone: "Asia/Dhaka";

  fare: {
    amountMinor: number;
    currency: "BDT";
  };

  capacity: number;
  confirmedCount: number;

  createdAt: string;
  updatedAt: string;
}

export const trainCollection = db.collection<Train>("trains");
