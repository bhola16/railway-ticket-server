import type { Request, Response } from "express";
import adminService from "./admin.service.ts";

const getAdminOverview = async (req: Request, res: Response): Promise<void> => {
  try {
    const overview = await adminService.getAdminOverview();

    res.status(200).send({
      success: true,
      data: overview,
      message: "Admin overview retrieved successfully.",
    });
  } catch (error) {
    console.error("Failed to fetch admin overview:", error);

    res.status(500).send({
      success: false,
      message: "Failed to retrieve admin overview.",
    });
  }
};

const getAllUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const search = String(req.query.search ?? "");
    const role = String(req.query.role ?? "");

    const users = await adminService.getAllUsers(search, role);

    res.status(200).send({
      success: true,
      data: users,
      message: "Users retrieved successfully.",
    });
  } catch (error) {
    console.error("Failed to fetch users:", error);

    res.status(500).send({
      success: false,
      message: "Failed to retrieve users.",
    });
  }
};

const updateUserRole = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = Array.isArray(req.params.userId)
      ? req.params.userId[0]
      : req.params.userId;

    const { role } = req.body;

    const validRoles = ["passenger", "operator", "admin"];

    if (!validRoles.includes(role)) {
      res.status(400).send({
        success: false,
        message: "Invalid user role.",
      });
      return;
    }

    // Prevent admins from changing their own role.
    if (req.user?.id === userId) {
      res.status(403).send({
        success: false,
        message: "You cannot change your own role.",
      });
      return;
    }

    const updatedUser = await adminService.updateUserRole(
      userId,
      role as "passenger" | "operator" | "admin",
    );

    if (!updatedUser) {
      res.status(404).send({
        success: false,
        message: "User not found.",
      });
      return;
    }

    res.status(200).send({
      success: true,
      data: updatedUser,
      message: "User role updated successfully.",
    });
  } catch (error) {
    console.error("Failed to update user role:", error);

    res.status(500).send({
      success: false,
      message: "Failed to update user role.",
    });
  }
};

const getAllTrains = async (req: Request, res: Response): Promise<void> => {
  try {
    const search = String(req.query.search || "");

    const trains = await adminService.getAllTrains(search);

    res.status(200).json({
      success: true,
      data: trains,
      message: "Trains fetched successfully.",
    });
  } catch (error) {
    console.error("Get all trains error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch trains.",
    });
  }
};

const deleteTrain = async (req: Request, res: Response): Promise<void> => {
  try {
    const trainId = Array.isArray(req.params.trainId)
      ? req.params.trainId[0]
      : req.params.trainId;

    const result = await adminService.deleteTrain(trainId);

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: result.message,
      });
      return;
    }

    res.status(200).json(result);
  } catch (error) {
    console.error("Delete train error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete train.",
    });
  }
};
const assignTrainToOperator = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const trainId = Array.isArray(req.params.trainId)
      ? req.params.trainId[0]
      : req.params.trainId;

    const { operatorId } = req.body;

    if (!operatorId) {
      res.status(400).json({
        success: false,
        message: "Operator ID is required.",
      });
      return;
    }

    const result = await adminService.assignTrainToOperator(
      trainId,
      operatorId,
    );

    if (!result.success) {
      res.status(400).json(result);
      return;
    }

    res.status(200).json(result);
  } catch (error) {
    console.error("Assign train error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to assign train.",
    });
  }
};

const getTrainAvailability = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const trainId = Array.isArray(req.params.trainId)
      ? req.params.trainId[0]
      : req.params.trainId;

    const availability = await adminService.getTrainAvailability(trainId);

    if (!availability) {
      res.status(404).json({
        success: false,
        message: "Train not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: availability,
      message: "Train availability fetched successfully.",
    });
  } catch (error) {
    console.error("Get train availability error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch train availability.",
    });
  }
};


const getAllSchedules = async (req: Request, res: Response): Promise<void> => {
  try {
    const search = String(req.query.search ?? "");
    const journeyDate = String(req.query.journeyDate ?? "");
    const origin = String(req.query.origin ?? "");
    const destination = String(req.query.destination ?? "");

    const schedules = await adminService.getAllSchedules(
      search,
      journeyDate,
      origin,
      destination,
    );

    res.status(200).json({
      success: true,
      data: schedules,
      message: "Schedules retrieved successfully.",
    });
  } catch (error) {
    console.error("Get all schedules error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve schedules.",
    });
  }
};

const deleteSchedule = async (req: Request, res: Response): Promise<void> => {
  try {
    const scheduleId = Array.isArray(req.params.scheduleId)
      ? req.params.scheduleId[0]
      : req.params.scheduleId;

    const result = await adminService.deleteSchedule(scheduleId);

    if (!result.success) {
      const statusCode = result.message === "Schedule not found." ? 404 : 400;

      res.status(statusCode).json(result);
      return;
    }

    res.status(200).json(result);
  } catch (error) {
    console.error("Delete schedule error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete schedule.",
    });
  }
};

const getScheduleAvailability = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const scheduleId = Array.isArray(req.params.scheduleId)
      ? req.params.scheduleId[0]
      : req.params.scheduleId;

    const availability = await adminService.getScheduleAvailability(scheduleId);

    if (!availability) {
      res.status(404).json({
        success: false,
        message: "Schedule not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: availability,
      message: "Schedule availability retrieved successfully.",
    });
  } catch (error) {
    console.error("Get schedule availability error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve schedule availability.",
    });
  }
};

const getScheduleBookings = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const scheduleId = Array.isArray(req.params.scheduleId)
      ? req.params.scheduleId[0]
      : req.params.scheduleId;

    const result = await adminService.getScheduleBookings(scheduleId);

    if (!result) {
      res.status(404).json({
        success: false,
        message: "Schedule not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: result,
      message: "Schedule bookings retrieved successfully.",
    });
  } catch (error) {
    console.error("Get schedule bookings error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve schedule bookings.",
    });
  }
};


export default {
  getAdminOverview,
  getAllUsers,
  updateUserRole,
  getAllTrains,
  deleteTrain,
  assignTrainToOperator,
  getTrainAvailability,

  getAllSchedules,
  deleteSchedule,
  getScheduleAvailability,
  getScheduleBookings,
};
