import type { Request, Response } from "express";
import type { UserRole } from "./user.model.ts";
import userService from "./user.service.ts";

const getAllUsers = async (req: Request, res: Response): Promise<void> => {
  const users = await userService.loadAllUsers();

  res.send({
    data: users,
  });
};

const getParamId = (id: string | string[]): string => {
  return Array.isArray(id) ? id[0] : id;
};

const updateUserRole = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { role } = req.body;

  const validRoles: UserRole[] = ["passenger", "operator", "admin"];

  if (!validRoles.includes(role)) {
    res.status(400).send({
      message: "Invalid user role.",
    });
    return;
  }

  if (!req.user) {
    res.status(401).send({
      message: "Unauthorized.",
    });
    return;
  }

  const result = await userService.updateUserRole(
    getParamId(id),
    role,
    req.user.id,
  );

  if (result === "not_found") {
    res.status(404).send({ message: "User not found." });
    return;
  }

  if (result === "self_update") {
    res.status(403).send({
      message: "You cannot change your own role.",
    });
    return;
  }

  if (result === "last_admin") {
    res.status(403).send({
      message: "You cannot remove the last administrator.",
    });
    return;
  }

  res.send({
    message: "User role updated successfully.",
  });
};

export default {
  getAllUsers,
  updateUserRole,
};
