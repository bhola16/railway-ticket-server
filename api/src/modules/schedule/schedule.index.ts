import { scheduleCollection } from "./schedule.model.ts";

export const createScheduleIndexes = async () => {
  await scheduleCollection.createIndex(
    { trainId: 1, journeyDate: 1 },
    { unique: true, name: "unique_train_journey_date" },
  );

  // Reuse the existing index instead of creating a duplicate.
  await scheduleCollection.createIndex(
    { createdBy: 1, journeyDate: 1 },
    { name: "operator_journey_date" },
  );
};
