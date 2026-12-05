import bookingService from "./booking.service.ts";

const CLEANUP_INTERVAL = 60 * 1000;

let cleanupRunning = false;

export const startBookingScheduler = () => {
  console.log("Booking expiration scheduler started.");

  const cleanup = async () => {
    if (cleanupRunning) return;

    cleanupRunning = true;

    try {
      const count = await bookingService.expirePendingBookings();

      if (count > 0) {
        console.log(`${count} expired booking(s) processed.`);
      }
    } catch (error) {
      console.error("Booking cleanup failed:", error);
    } finally {
      cleanupRunning = false;
    }
  };

  // Run once when the server starts.
  void cleanup();

  // Then run every minute.
  setInterval(() => {
    void cleanup();
  }, CLEANUP_INTERVAL);
};
