import express from "express";
import * as availabilityController from "./availability.controller.ts";

export const availabilityRouter = express.Router();

availabilityRouter.get("/", availabilityController.getAllSchedules);

availabilityRouter.get(
  "/search",
  availabilityController.searchSchedulesController,
);
