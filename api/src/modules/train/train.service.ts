import { ObjectId } from "mongodb";
import { trainCollection, type Train } from "./train.model.ts";

type CreateTrainInput = Omit<
  Train,
  "_id" | "createdAt" | "updatedAt" | "confirmedCount"
>;

type UpdateTrainInput = Partial<
  Omit<
    Train,
    | "_id"
    | "createdBy"
    | "operatorEmail"
    | "createdAt"
    | "updatedAt"
    | "confirmedCount"
  >
>;

const loadAllTrains = async (): Promise<Train[]> => {
  return trainCollection.find().toArray();
};

const loadTrainsByOperator = async (operatorId: string): Promise<Train[]> => {
  return trainCollection.find({ createdBy: operatorId }).toArray();
};

const createTrain = async (trainData: CreateTrainInput): Promise<Train> => {
  const now = new Date().toISOString();

  const newTrain = {
    ...trainData,
    confirmedCount: 0,
    createdAt: now,
    updatedAt: now,
  };

  const result = await trainCollection.insertOne(newTrain as Train);

  return {
    ...newTrain,
    _id: result.insertedId,
  } as Train;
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
    departureTime: updateData.departureTime,
    arrivalTime: updateData.arrivalTime,
    timezone: updateData.timezone,
    fare: updateData.fare,
    capacity: updateData.capacity,
  };

  // Remove undefined fields so existing values are not overwritten.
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
