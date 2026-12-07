import type { NextFunction, Request, Response } from "express";

const errorHandler = (
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  console.error("API Error:", error);

  const message =
    error instanceof Error ? error.message : "Internal server error.";

  res.status(500).json({
    success: false,
    message,
  });
};

export default errorHandler;
