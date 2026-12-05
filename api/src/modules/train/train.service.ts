import { ObjectId } from "mongodb";
import { trainCollection, type Train } from "./train.model.ts";

type CreateTrainInput = Omit<Train, "_id" | "createdAt" | "updatedAt">;

type UpdateTrainInput = Partial<
  Omit<Train, "_id" | "createdBy" | "operatorEmail" | "createdAt" | "updatedAt">
>;

const loadAllTrains = async (): Promise<Train[]> => {
  return trainCollection.find().toArray();
};

const loadTrainsByOperator = async (operatorId: string): Promise<Train[]> => {
  return trainCollection.find({ createdBy: operatorId }).toArray();
};

const createTrain = async (trainData: CreateTrainInput): Promise<Train> => {
  const now = new Date().toISOString();

  const newTrain: Train = {
    ...trainData,
    createdAt: now,
    updatedAt: now,
  };

  const result = await trainCollection.insertOne(newTrain);

  return {
    ...newTrain,
    _id: result.insertedId,
  };
};

const updateTrain = async (
  trainId: string,
  operatorId: string,
  operatorEmail: string,
  updateData: UpdateTrainInput,
) => {
  if (!ObjectId.isValid(trainId)) {
    throw new Error("Invalid train ID.");
  }

  const allowedFields: UpdateTrainInput = {
    name: updateData.name,
    trainNumber: updateData.trainNumber,
    image: updateData.image,
    origin: updateData.origin,
    destination: updateData.destination,
    timezone: updateData.timezone,
    classes: updateData.classes,
    capacity: updateData.capacity,
  };

  const cleanFields = Object.fromEntries(
    Object.entries(allowedFields).filter(([, value]) => value !== undefined),
  );

  const result = await trainCollection.findOneAndUpdate(
    {
      _id: new ObjectId(trainId),
      createdBy: operatorId,
      operatorEmail,
    },
    {
      $set: {
        ...cleanFields,
        updatedAt: new Date().toISOString(),
      },
    },
    { returnDocument: "after" },
  );

  if (!result) {
    throw new Error("Train not found or you are not authorized to update it.");
  }

  return result;
};

const deleteTrain = async (
  trainId: string,
  operatorId: string,
  operatorEmail: string,
) => {
  if (!ObjectId.isValid(trainId)) {
    throw new Error("Invalid train ID.");
  }

  const result = await trainCollection.deleteOne({
    _id: new ObjectId(trainId),
    createdBy: operatorId,
    operatorEmail,
  });

  if (result.deletedCount === 0) {
    throw new Error("Train not found or you are not authorized to delete it.");
  }

  return result;
};

export default {
  loadAllTrains,
  loadTrainsByOperator,
  createTrain,
  updateTrain,
  deleteTrain,
};
