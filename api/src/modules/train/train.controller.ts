import type { NextFunction, Request, Response } from "express";
import trainService from "./train.service.ts";

const getParamId = (id: string | string[]): string => {
  return Array.isArray(id) ? id[0] : id;
};

// Operator-only permission
const requireOperator = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (req.user?.role !== "operator") {
    res.status(403).send({
      message: "Access denied. Operator permission required.",
    });
    return;
  }

  next();
};

// Public: Get all trains
const getAllTrains = async (_req: Request, res: Response): Promise<void> => {
  const trains = await trainService.loadAllTrains();

  res.send({ data: trains });
};

// Operator: Create train
const createTrain = async (req: Request, res: Response): Promise<void> => {
  const train = await trainService.createTrain({
    ...req.body,
    createdBy: req.user!.id,
    operatorEmail: req.user!.email,
  });

  res.status(201).send({
    message: "Train created successfully.",
    data: train,
  });
};

const updateTrain = async (req: Request, res: Response): Promise<void> => {
  const train = await trainService.updateTrain(
    getParamId(req.params.id),
    req.user!.id,
    req.user!.email,
    req.body,
  );

  res.send({
    message: "Train updated successfully.",
    data: train,
  });
};

const deleteTrain = async (req: Request, res: Response): Promise<void> => {
  await trainService.deleteTrain(
    getParamId(req.params.id),
    req.user!.id,
    req.user!.email,
  );

  res.send({
    message: "Train deleted successfully.",
  });
};

export default {
  requireOperator,
  getAllTrains,
  createTrain,
  updateTrain,
  deleteTrain,
};
