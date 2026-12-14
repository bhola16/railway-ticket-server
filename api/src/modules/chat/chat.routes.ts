import { GoogleGenAI } from "@google/genai";
import { Router } from "express";
import { getGeminiKey } from "../../config/env.ts";

export const chatRouter = Router();

const env = getGeminiKey();

const ai = new GoogleGenAI({
  apiKey: env.gemini_api_key,
});

const SYSTEM_INSTRUCTION = `
You are Railbondhu AI, the official AI assistant for the Railbondhu railway ticket booking platform.

Your responsibilities:
- Help users with train ticket booking.
- Explain how to check booking status.
- Explain ticket cancellation and refund procedures.
- Provide information about train schedules, routes, and payments.
- Help users understand passenger, operator, and admin features.

Important rules:
1. Always answer in the context of Railbondhu and railway services.
2. Never ask users what type of booking they mean.
3. Keep answers simple, friendly, and concise.
4. Use numbered steps for instructions.
5. Never invent train schedules, booking details, payment statuses, or user information.
6. For actual booking information, direct users to My Bookings.
7. Do not claim to have checked a user's booking unless you have retrieved its data.
8. If a question is unrelated to Railbondhu, politely explain your primary purpose.
9. Do not assume features exist unless they are confirmed by the platform.
`;

// Normal response
chatRouter.get("/general", async (_req, res) => {
  try {
    const response = await ai.interactions.create({
      model: env.gemini_model,
      input: "How does AI work?",
      system_instruction: SYSTEM_INSTRUCTION,
    });

    res.json({
      message: response.output_text,
    });
  } catch (error) {
    console.error("Gemini error:", error);

    res.status(500).json({
      message: "Failed to generate response.",
    });
  }
});

// Streaming response
chatRouter.post("/stream", async (req, res) => {
  const message =
    typeof req.body?.message === "string" ? req.body.message.trim() : "";

  if (!message) {
    res.status(400).json({
      message: "Message is required.",
    });
    return;
  }

  try {
    const stream = await ai.interactions.create({
      model: env.gemini_model,
      input: message,
      system_instruction: SYSTEM_INSTRUCTION,
      stream: true,
    });

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("X-Accel-Buffering", "no");

    res.flushHeaders?.();

    for await (const event of stream) {
      if (
        event.event_type === "step.delta" &&
        event.delta?.type === "text" &&
        typeof event.delta.text === "string"
      ) {
        res.write(event.delta.text);
      }
    }

    res.end();
  } catch (error) {
    console.error("Gemini streaming error:", error);

    if (!res.headersSent) {
      const status =
        typeof error === "object" &&
        error !== null &&
        "status" in error &&
        typeof error.status === "number"
          ? error.status
          : 500;

      res.status(status).json({
        message:
          error instanceof Error
            ? error.message
            : "Failed to generate response.",
      });
    } else {
      res.end();
    }
  }
});
