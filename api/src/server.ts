import app from "./app.ts";
import { connectToMongoDB } from "./config/db.ts";
import { createScheduleIndexes } from "./modules/schedule/schedule.index.ts";

const PORT = 5000;

async function startServer() {
  try {
    await connectToMongoDB();
    await createScheduleIndexes();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
