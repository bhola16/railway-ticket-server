import type { Request, Response } from "express";
import availabilityService from "./availability.service.ts";

const searchSchedules = async (req: Request, res: Response) => {
  try {
    const { origin, destination, journeyDate } = req.query;

    if (
      typeof origin !== "string" ||
      typeof destination !== "string" ||
      typeof journeyDate !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Origin, destination, and journey date are required.",
      });
      return;
    }

    const schedules = await availabilityService.searchSchedules({
      origin,
      destination,
      journeyDate,
    });

    res.status(200).json({
      success: true,
      message: "Schedules retrieved successfully.",
      total: schedules.length,
      data: schedules,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to search schedules.",
    });
  }
};

export default {
  searchSchedules,
};
