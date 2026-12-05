import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware.ts";
import trainController from "./train.controller.ts";

export const trainRouter = Router();

trainRouter.get("/", trainController.getAllTrains);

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
