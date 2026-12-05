import type { NextFunction, Request, Response } from "express";
import trainService from "./train.service.ts";

const getParamId = (id: string | string[]): string => {
  return Array.isArray(id) ? id[0] : id;
};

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

  res.send({
    success: true,
    total: trains.length,
    data: trains,
  });
};

// Operator: Create train
const createTrain = async (req: Request, res: Response): Promise<void> => {
  const {
    name,
    trainNumber,
    image,
    origin,
    destination,
    timezone,
    classes,
    capacity,
  } = req.body;

  if (
    !name ||
    !trainNumber ||
    !image ||
    !origin ||
    !destination ||
    !Array.isArray(classes) ||
    classes.length === 0 ||
    !Number.isInteger(capacity) ||
    capacity <= 0
  ) {
    res.status(400).send({
      success: false,
      message: "Please provide valid train information.",
    });
    return;
  }

  const train = await trainService.createTrain({
    name,
    trainNumber,
    image,
    origin,
    destination,
    timezone: timezone || "Asia/Dhaka",
    classes,
    capacity,
    createdBy: req.user!.id,
    operatorEmail: req.user!.email,
  });

  res.status(201).send({
    success: true,
    message: "Train created successfully.",
    data: train,
  });
};

// Operator: Update train
const updateTrain = async (req: Request, res: Response): Promise<void> => {
  const {
    name,
    trainNumber,
    image,
    origin,
    destination,
    timezone,
    classes,
    capacity,
  } = req.body;

  const updateData = {
    name,
    trainNumber,
    image,
    origin,
    destination,
    timezone,
    classes,
    capacity,
  };

  const train = await trainService.updateTrain(
    getParamId(req.params.id),
    req.user!.id,
    req.user!.email,
    updateData,
  );

  res.send({
    success: true,
    message: "Train updated successfully.",
    data: train,
  });
};

// Operator: Delete train
const deleteTrain = async (req: Request, res: Response): Promise<void> => {
  await trainService.deleteTrain(
    getParamId(req.params.id),
    req.user!.id,
    req.user!.email,
  );

  res.send({
    success: true,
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
