import { bookingCollection } from "./booking.model.ts";

export const createBookingIndexes = async () => {
  await bookingCollection.createIndex(
    { passengerId: 1, createdAt: -1 },
    { name: "passenger_booking_history" },
  );

  await bookingCollection.createIndex(
    { bookingStatus: 1, expiresAt: 1 },
    { name: "pending_booking_expiration" },
  );

  await bookingCollection.createIndex(
    { scheduleId: 1 },
    { name: "schedule_bookings" },
  );

  await bookingCollection.createIndex(
    { bookingReference: 1 },
    {
      unique: true,
      name: "unique_booking_reference",
      partialFilterExpression: {
        bookingReference: { $type: "string" },
      },
    },
  );

  // console.log("Booking indexes created.");
};
