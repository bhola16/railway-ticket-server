import app from "./app.ts";
import { connectToMongoDB } from "./config/db.ts";
import { createBookingIndexes } from "./modules/booking/booking.index.ts";
import { startBookingScheduler } from "./modules/booking/booking.scheduler.ts";
import { createScheduleIndexes } from "./modules/schedule/schedule.index.ts";

const PORT = 5000;

async function startServer() {
  try {
    await connectToMongoDB();
    await createBookingIndexes();

    await createScheduleIndexes();

    startBookingScheduler();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
