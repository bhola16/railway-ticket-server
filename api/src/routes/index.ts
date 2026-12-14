import { Router } from "express";
import { availabilityRouter } from "../modules/availability/availability.route.ts";
import { bookingRouter } from "../modules/booking/booking.routes.ts";
import { paymentRouter } from "../modules/payment/payment.routes.ts";
import { scheduleRouter } from "../modules/schedule/schedule.routes.ts";
import { trainRouter } from "../modules/train/train.routes.ts";
import { userRouter } from "../modules/user/user.routes.ts";
import { adminRouter } from "../modules/admin/admin.route.ts";
import { chatRouter } from "../modules/chat/chat.routes.ts";

const router = Router();


router.use("/admin", adminRouter);

router.use("/trains", trainRouter);
router.use("/payments", paymentRouter);
router.use("/availability", availabilityRouter);
router.use("/users", userRouter);
router.use("/schedules", scheduleRouter);
router.use("/bookings", bookingRouter);

router.use('/chats', chatRouter);

export default router;
