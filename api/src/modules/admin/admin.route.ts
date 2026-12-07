import { Router } from "express";
import { requireAuth, requireAdmin } from "../../middleware/auth.middleware.ts";
import adminController from "./admin.controller.ts";

export const adminRouter = Router();

adminRouter.get(
  "/overview",
  requireAuth,
  requireAdmin,
  adminController.getAdminOverview,
);

adminRouter.get(
  "/users",
  requireAuth,
  requireAdmin,
  adminController.getAllUsers,
);

adminRouter.patch(
  "/users/:userId/role",
  requireAuth,
  requireAdmin,
  adminController.updateUserRole,
);

adminRouter.get(
  "/trains",
  requireAuth,
  requireAdmin,
  adminController.getAllTrains,
);

adminRouter.delete(
  "/trains/:trainId",
  requireAuth,
  requireAdmin,
  adminController.deleteTrain,
);

adminRouter.patch(
  "/trains/:trainId/assign",
  requireAuth,
  requireAdmin,
  adminController.assignTrainToOperator,
);

adminRouter.get(
  "/trains/:trainId/availability",
  requireAuth,
  requireAdmin,
  adminController.getTrainAvailability,
);