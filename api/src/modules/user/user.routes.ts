import { Router } from "express";
import userController from "./user.controller.ts";
import { requireAuth, requireAdmin } from "../../middleware/auth.middleware.ts";

export const userRouter = Router();

userRouter.get("/", requireAuth, requireAdmin, userController.getAllUsers);

userRouter.patch(
  "/:id/role",
  requireAuth,
  requireAdmin,
  userController.updateUserRole,
);
