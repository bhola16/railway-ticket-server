import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware.ts";
import scheduleController from "./schedule.controller.ts";

export const scheduleRouter = Router();

const requireOperator = (
  req: import("express").Request,
  res: import("express").Response,
  next: import("express").NextFunction,
) => {
  if (req.user?.role !== "operator") {
    res.status(403).send({
      message: "Operator permission required.",
    });
    return;
  }

  next();
};

scheduleRouter.use(requireAuth, requireOperator);

scheduleRouter.get(
  "/booking-summary",
  scheduleController.getScheduleBookingSummary,
);
scheduleRouter.get("/:id/bookings", scheduleController.getScheduleBookings);

scheduleRouter.get("/my", scheduleController.getMySchedules);
scheduleRouter.post("/", scheduleController.createSchedule);
scheduleRouter.patch("/:id", scheduleController.updateSchedule);
scheduleRouter.delete("/:id", scheduleController.deleteSchedule);
