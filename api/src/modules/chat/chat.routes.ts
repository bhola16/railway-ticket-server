import { GoogleGenAI } from "@google/genai";
import { Router } from "express";
import { getGeminiKey } from "../../config/env.ts";

export const chatRouter = Router();

const env = getGeminiKey();

const ai = new GoogleGenAI({
  apiKey: env.gemini_api_key,
});

// Normal response
chatRouter.get("/general", async (req, res) => {
  try {
    const response = await ai.interactions.create({
      model: env.gemini_model,
      input: "How AI Works",
    });

    console.log(response.output_text);

    res.json({
      message: response.output_text,
    });
  } catch (error) {
    console.error("Gemini error:", error);

    res.status(500).json({
      message: "Failed to generate response",
    });
  }
});

// Streaming response
chatRouter.get("/stream", async (req, res) => {
  try {
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Transfer-Encoding", "chunked");

    const stream = await ai.interactions.create({
      model: env.gemini_model,
      input: "Explain in one line: Are potato fries good for health or not?",
      stream: true,
    });

    // console.log("Current Gemini Model:", env.gemini_model);

    for await (const event of stream) {
      console.log("Event:", event);

      if (event.event_type === "step.delta" && event.delta?.type === "text") {
        console.log("Generated text:", event.delta.text);

        res.write(event.delta.text);
      }
    }

    console.log("Streaming completed!");
    res.end();
  } catch (error: any) {
    console.log("FULL ERROR:", error);
    console.log("ERROR MESSAGE:", error.message);
    console.log("ERROR STATUS:", error.status);

    if (!res.headersSent) {
      res.status(error.status || 500).json({
        message: error.message,
        status: error.status,
      });
    } else {
      res.end();
    }
  }
});
