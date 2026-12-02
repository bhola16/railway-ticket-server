import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.ts";
import trainController from "./train.controller.ts";

export const trainRouter = Router();

// Everyone can view all trains
trainRouter.get("/", trainController.getAllTrains);

// Only authenticated operators can manage trains
trainRouter.post(
  "/",
  requireAuth,
  trainController.requireOperator,
  trainController.createTrain,
);

trainRouter.patch(
  "/:id",
  requireAuth,
  trainController.requireOperator,
  trainController.updateTrain,
);

trainRouter.delete(
  "/:id",
  requireAuth,
  trainController.requireOperator,
  trainController.deleteTrain,
);
