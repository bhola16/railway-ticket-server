import express, { type Request, type Response } from "express";

export const availabilityRouter = express.Router();

// Placeholder smoke routes (not yet in openapi). Responses are JSON per
// docs/04-api-conventions §1 — API media type is application/json, never HTML.
availabilityRouter.get("/", (_req: Request, res: Response) => {
  res.json({ status: "ok", message: "Server is available and coming by rail road." });
});

availabilityRouter.get("/events", (_req: Request, res: Response) => {
  res.json({ status: "ok", message: "This is event." });
});
