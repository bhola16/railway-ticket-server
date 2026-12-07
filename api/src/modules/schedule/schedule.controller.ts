import type { Request, Response } from "express";
import scheduleService from "./schedule.service.ts";

const getMySchedules = async (req: Request, res: Response): Promise<void> => {
  const schedules = await scheduleService.getOperatorSchedules(req.user!.id);

  res.send({ data: schedules });
};

const getScheduleBookingSummary = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const schedules = await scheduleService.getScheduleBookingSummary(
    req.user!.id,
  );

  res.send({
    success: true,
    total: schedules.length,
    data: schedules,
  });
};

const getScheduleBookings = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const bookings = await scheduleService.getScheduleBookings(
    req.params.id as string,
    req.user!.id,
  );

  res.send({
    success: true,
    total: bookings.length,
    data: bookings,
  });
};

const createSchedule = async (req: Request, res: Response): Promise<void> => {
  const schedule = await scheduleService.createSchedule(
    req.body,
    req.user!.id,
    req.user!.email,
  );

  res.status(201).send({
    message: "Schedule created successfully.",
    data: schedule,
  });
};

const updateSchedule = async (req: Request, res: Response): Promise<void> => {
  const schedule = await scheduleService.updateSchedule(
    req.params.id as string,
    req.user!.id,
    req.body,
  );

  res.send({
    message: "Schedule updated successfully.",
    data: schedule,
  });
};

const deleteSchedule = async (req: Request, res: Response): Promise<void> => {
  await scheduleService.deleteSchedule(req.params.id as string, req.user!.id);

  res.send({
    message: "Schedule deleted successfully.",
  });
};

export default {
  getMySchedules,
  getScheduleBookingSummary,
  getScheduleBookings,
  createSchedule,
  updateSchedule,
  deleteSchedule,
};
