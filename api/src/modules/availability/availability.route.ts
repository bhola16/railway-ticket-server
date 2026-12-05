import express, { type Request, type Response } from "express";
import availabilityController from "./availability.controller.ts";

export const availabilityRouter = express.Router();

availabilityRouter.get("/search", availabilityController.searchSchedules);

// Existing smoke-test routes
availabilityRouter.get("/", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    message: "Availability service is running.",
  });
});

availabilityRouter.get("/events", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    message: "This is event.",
  });
});
