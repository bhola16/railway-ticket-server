import { GoogleGenAI } from "@google/genai";
import { Router } from "express";
import { getGeminiKey } from "../../config/env.ts";
import { requireAuth } from "../../middleware/auth.middleware.ts";
import {
  getMyBookings,
  searchTrainSchedules,
  getTrainDetails,
  getUpcomingSchedules,
} from "./chat.service.ts";

export const chatRouter = Router();

const env = getGeminiKey();

const ai = new GoogleGenAI({
  apiKey: env.gemini_api_key,
});

// =====================================================
// SYSTEM INSTRUCTION
// =====================================================

const SYSTEM_INSTRUCTION = `
You are Railbondhu AI, the official AI assistant for the Railbondhu railway ticket booking platform.

Your responsibilities:
- Help users with train ticket booking.
- Explain booking status, payment, cancellation, and refund procedures.
- Provide train, route, schedule, and fare information.
- Explain passenger, operator, and admin features.

GENERAL RULES:
1. Always answer in the context of Railbondhu and railway services.
2. Keep answers simple, friendly, and concise.
3. Never invent train schedules, booking details, payment statuses, fares, or user information.
4. Never ask users for their passenger ID.
5. Never access another passenger's booking records.
6. Do not claim that a feature exists unless it is confirmed.
7. If a question is unrelated to Railbondhu, politely explain your purpose.
8. Use conversation context to understand follow-up questions.

BOOKING RULES:
1. When a passenger asks about their bookings, tickets, or payment status, use get_my_bookings.
2. Only report booking information returned by the database tool.
3. Use the requested train number, booking reference, or limit when provided.
4. For "latest booking" or "last booking", request limit 1.
5. If no bookings are found, clearly explain that.
6. Never invent booking summary counts.
7. Calculate booking summaries only from returned records.
8. If booking information cannot be retrieved, suggest checking My Bookings.

TRAIN AND SCHEDULE RULES:
1. Use search_train_schedules for route, date, or train schedule searches.
2. Use get_train_details when users ask about a specific train.
3. Use get_upcoming_schedules when users ask about upcoming trains generally.
4. Only provide information returned by the database tools.
5. Never invent train names, routes, dates, timings, fares, or seat availability.
6. If no matching schedules are found, clearly inform the user.
7. Available seats are calculated as capacity minus bookedCount.
8. Display fares in BDT.
9. Interpret journey dates using Asia/Dhaka timezone.
10. Never claim that schedule information is updated in real time.
11. If the user provides only a route, search using that route.
12. Do not ask for information that is not necessary for the requested search.

RESPONSE FORMATTING:
1. Use Markdown formatting.
2. Use headings when appropriate.
3. Use bold text for important information.
4. Use numbered lists for instructions.
5. Use bullet points for general information.
6. Use Markdown tables only when comparing structured information.
7. Separate multiple booking details using horizontal dividers.
8. Keep paragraphs short and readable.
9. Use emojis sparingly.
10. Avoid unnecessary introductions and repeated closing messages.

IMPORTANT:
Database tool results are the source of truth.
If a tool returns no data or fails, never make up an answer.
`;

// =====================================================
// GEMINI FUNCTION DECLARATIONS
// =====================================================

const getMyBookingsTool = {
  type: "function" as const,
  name: "get_my_bookings",
  description:
    "Retrieve the authenticated passenger's bookings. Supports filtering by train number, booking reference, and result limit.",
  parameters: {
    type: "object" as const,
    properties: {
      trainNumber: {
        type: "string",
        description: "Filter bookings by train number.",
      },
      bookingReference: {
        type: "string",
        description: "Find a specific booking by its reference.",
      },
      limit: {
        type: "integer",
        description:
          "Maximum number of bookings to return. Use 1 for the latest booking.",
      },
    },
  },
};

const searchTrainSchedulesTool = {
  type: "function" as const,
  name: "search_train_schedules",
  description:
    "Search train schedules by origin, destination, journey date, train number, or train name.",
  parameters: {
    type: "object" as const,
    properties: {
      origin: {
        type: "string",
        description: "Departure station.",
      },
      destination: {
        type: "string",
        description: "Arrival station.",
      },
      journeyDate: {
        type: "string",
        description: "Journey date in YYYY-MM-DD format.",
      },
      trainNumber: {
        type: "string",
        description: "Train number.",
      },
      trainName: {
        type: "string",
        description: "Train name.",
      },
      limit: {
        type: "integer",
        description: "Maximum number of schedules to return.",
      },
    },
  },
};

const getTrainDetailsTool = {
  type: "function" as const,
  name: "get_train_details",
  description:
    "Get train information and its upcoming schedules using a train name or train number.",
  parameters: {
    type: "object" as const,
    properties: {
      identifier: {
        type: "string",
        description: "Train name or train number.",
      },
    },
    required: ["identifier"],
  },
};

const getUpcomingSchedulesTool = {
  type: "function" as const,
  name: "get_upcoming_schedules",
  description: "Retrieve upcoming train schedules from the database.",
  parameters: {
    type: "object" as const,
    properties: {
      limit: {
        type: "integer",
        description: "Maximum number of upcoming schedules.",
      },
    },
  },
};

// =====================================================
// GENERAL CHAT RESPONSE
// =====================================================

chatRouter.get("/general", async (_req, res) => {
  try {
    const response = await ai.interactions.create({
      model: env.gemini_model,
      input: "What can Railbondhu AI help me with?",
      system_instruction: SYSTEM_INSTRUCTION,
    });

    res.json({
      message: response.output_text,
    });
  } catch (error) {
    console.error("Gemini general error:", error);

    res.status(500).json({
      message: "Failed to generate response.",
    });
  }
});

// =====================================================
// EXECUTE GEMINI FUNCTION CALL
// =====================================================

async function executeFunctionCall(
  name: string,
  rawArguments: unknown,
  passengerId: string,
  isPassenger: boolean,
): Promise<unknown> {
  const args =
    typeof rawArguments === "string"
      ? JSON.parse(rawArguments)
      : (rawArguments ?? {});

  if (typeof args !== "object" || args === null || Array.isArray(args)) {
    throw new Error("Invalid function arguments.");
  }

  const params = args as Record<string, unknown>;

  switch (name) {
    case "get_my_bookings": {
      if (!isPassenger) {
        throw new Error("Only passengers can access their bookings.");
      }

      return getMyBookings(passengerId, {
        trainNumber:
          typeof params.trainNumber === "string"
            ? params.trainNumber
            : undefined,

        bookingReference:
          typeof params.bookingReference === "string"
            ? params.bookingReference
            : undefined,

        limit: typeof params.limit === "number" ? params.limit : undefined,
      });
    }

    case "search_train_schedules": {
      return searchTrainSchedules({
        origin: typeof params.origin === "string" ? params.origin : undefined,

        destination:
          typeof params.destination === "string"
            ? params.destination
            : undefined,

        journeyDate:
          typeof params.journeyDate === "string"
            ? params.journeyDate
            : undefined,

        trainNumber:
          typeof params.trainNumber === "string"
            ? params.trainNumber
            : undefined,

        trainName:
          typeof params.trainName === "string" ? params.trainName : undefined,

        limit: typeof params.limit === "number" ? params.limit : undefined,
      });
    }

    case "get_train_details": {
      if (typeof params.identifier !== "string" || !params.identifier.trim()) {
        throw new Error("A train name or number is required.");
      }

      return getTrainDetails(params.identifier.trim());
    }

    case "get_upcoming_schedules": {
      return getUpcomingSchedules(
        typeof params.limit === "number" ? params.limit : undefined,
      );
    }

    default:
      throw new Error(`Unsupported function: ${name}`);
  }
}

// =====================================================
// CHAT WITH GEMINI FUNCTION CALLING
// =====================================================

chatRouter.post("/stream", requireAuth, async (req, res) => {
  const message =
    typeof req.body?.message === "string" ? req.body.message.trim() : "";

  if (!message) {
    res.status(400).json({
      message: "Message is required.",
    });
    return;
  }

  try {
    const passengerId = req.user!.id;
    const isPassenger = req.user!.role === "passenger";

    // Available tools depend on the authenticated user's role.
    const tools = [
      searchTrainSchedulesTool,
      getTrainDetailsTool,
      getUpcomingSchedulesTool,
      ...(isPassenger ? [getMyBookingsTool] : []),
    ];

    // First interaction: Gemini processes the user's question.
    const interaction = await ai.interactions.create({
      model: env.gemini_model,
      input: message,
      system_instruction: SYSTEM_INSTRUCTION,
      tools,
    });

    let finalText = interaction.output_text ?? "";

    // Find all requested function calls.
    const functionCalls = (interaction.steps ?? []).filter(
      (step) => step.type === "function_call",
    );

    if (functionCalls.length > 0) {
      // Execute database functions.
      const toolResults = await Promise.all(
        functionCalls.map(async (step) => {
          console.log("Gemini function call:", step.name, step.arguments);

          const result = await executeFunctionCall(
            step.name,
            step.arguments,
            passengerId,
            isPassenger,
          );

          console.log("Function result:", step.name, result);

          // Return the result in Gemini's expected format.
          return {
            type: "function_result" as const,
            name: step.name,
            call_id: step.id,
            result: [
              {
                type: "text" as const,
                text: JSON.stringify(result ?? null),
              },
            ],
          };
        }),
      );

      // Second interaction: Gemini generates an answer using database data.
      const finalInteraction = await ai.interactions.create({
        model: env.gemini_model,
        previous_interaction_id: interaction.id,
        input: toolResults,
        system_instruction: SYSTEM_INSTRUCTION,
        tools,
      });

      finalText =
        finalInteraction.output_text ??
        "I couldn't generate a response using the retrieved data.";
    }

    // Send the completed response to the frontend.
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("X-Accel-Buffering", "no");

    res.end(finalText);
  } catch (error) {
    console.error("Gemini chat error:", error);

    if (!res.headersSent) {
      res.status(500).json({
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

// =====================================================
// GET AUTHENTICATED PASSENGER'S BOOKINGS
// =====================================================

chatRouter.get("/my-bookings", requireAuth, async (req, res) => {
  try {
    if (req.user?.role !== "passenger") {
      res.status(403).json({
        message: "Only passengers can access their bookings.",
      });
      return;
    }

    const bookings = await getMyBookings(req.user.id);

    res.json({
      message: "Bookings retrieved successfully.",
      bookings,
    });
  } catch (error) {
    console.error("Get my bookings error:", error);

    res.status(500).json({
      message: "Failed to retrieve bookings.",
    });
  }
});
