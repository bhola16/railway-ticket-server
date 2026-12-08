import cors from "cors";
import express, { type Express, type Request, type Response } from "express";
import errorHandler from "./middleware/error.middleware.ts";
import router from "./routes/index.ts";

const app: Express = express();

const origin = process.env.BETTER_AUTH_URL || "http://localhost:3000";

app.use(
  cors({
    origin: origin,
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use("/api/v1", router);

app.get("/", (_req: Request, res: Response) => {
  res.send("Hello Railway..!");
});

app.use(errorHandler);
export default app;
