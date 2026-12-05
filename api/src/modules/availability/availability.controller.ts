import type { Request, Response } from "express";
import {
  getAllUpcomingSchedules,
  searchSchedules,
} from "./availability.service.ts";

export const getAllSchedules = async (_req: Request, res: Response) => {
  try {
    const data = await getAllUpcomingSchedules();

    res.status(200).json({
      success: true,
      total: data.length,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to load schedules.",
    });
  }
};

export const searchSchedulesController = async (
  req: Request,
  res: Response,
) => {
  try {
    const { origin, destination, journeyDate } = req.query;

    if (
      typeof origin !== "string" ||
      typeof destination !== "string" ||
      typeof journeyDate !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Origin, destination and journey date are required.",
      });
      return;
    }

    const data = await searchSchedules({
      origin,
      destination,
      journeyDate,
    });

    res.status(200).json({
      success: true,
      total: data.length,
      data,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to search schedules.",
    });
  }
};
