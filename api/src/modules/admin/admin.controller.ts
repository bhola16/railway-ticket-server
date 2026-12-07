
import type { Request, Response } from "express";
import adminService from "./admin.service.ts";

const getAdminOverview = async (
  req: Request,
  res: Response,
): Promise<void> => {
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

const getAllUsers = async (
  req: Request,
  res: Response,
): Promise<void> => {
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



export default {
  getAdminOverview,
  getAllUsers,
  updateUserRole,
};
