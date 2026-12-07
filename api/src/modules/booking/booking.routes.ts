import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware.ts";
import bookingController from "./booking.controller.ts";
import { bookingCollection } from "./booking.model.ts";

export const bookingRouter = Router();

const requirePassenger = (
  req: import("express").Request,
  res: import("express").Response,
  next: import("express").NextFunction,
) => {
  if (req.user?.role !== "passenger") {
    res.status(403).json({
      success: false,
      message: "Passenger permission required.",
    });
    return;
  }

  next();
};

const requireOperator = (
  req: import("express").Request,
  res: import("express").Response,
  next: import("express").NextFunction,
) => {
  if (req.user?.role !== "operator") {
    res.status(403).json({
      success: false,
      message: "Operator permission required.",
    });
    return;
  }

  next();
};
bookingRouter.use(requireAuth);

// bookingRouter.get("/agg", async (req, res) => {
  
//   const pipeline = [
//     {
//       $addFields: {
//         userObjectId: {
//           $toObjectId: "$passengerId",
//         },
//       },
//     },
//     {
//       $lookup: {
//         from: "user",
//         localField: "userObjectId",
//         foreignField: "_id",
//         as: "user",
//       },
//     },
//     {
//       $unwind: {
//         path: "$user",
//         preserveNullAndEmptyArrays: true,
//       },
//     },

//     // Join train information
//     {
//       $lookup: {
//         from: "trains",
//         localField: "trainId",
//         foreignField: "_id",
//         as: "train",
//       },
//     },
//     {
//       $unwind: {
//         path: "$train",
//         preserveNullAndEmptyArrays: true,
//       },
//     },

//     // Select output fields
//     {
//       $project: {
//         _id: 1,
//         bookingReference: 1,

//         passengerId: 1,
//         passengerName: 1,
//         passengerEmail: 1,
//         username: "$user.name",

//         scheduleId: 1,
//         trainId: 1,
//         trainName: "$train.name",
//         trainNumber: "$train.trainNumber",
//         trainImage: "$train.image",

//         origin: 1,
//         destination: 1,
//         journeyDate: 1,
//         departureTime: 1,
//         arrivalTime: 1,

//         className: 1,
//         seatCount: 1,

//         fare: 1,

//         bookingStatus: 1,
//         paymentStatus: 1,

//         expiresAt: 1,
//         createdAt: 1,
//         updatedAt: 1,
//       },
//     },
//   ];

//   const result = await bookingCollection.aggregate(pipeline).toArray();

//   res.send(result);
// });

// Passenger routes
bookingRouter.post("/", requirePassenger, bookingController.createBooking);
bookingRouter.get("/my", requirePassenger, bookingController.getMyBookings);

// Operator route — must be before /:id
bookingRouter.get(
  "/operator",
  requireOperator,
  bookingController.getOperatorBookings,
);

// Passenger booking details
bookingRouter.get("/:id", requirePassenger, bookingController.getBookingById);
