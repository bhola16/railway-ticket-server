import { Router } from "express";
import { availabilityRouter } from "../modules/availability/availability.route.ts";
import { paymentRouter } from "../modules/payment/payment.routes.ts";
import { scheduleRouter } from "../modules/schedule/schedule.routes.ts";
import { trainRouter } from "../modules/train/train.routes.ts";
import { userRouter } from "../modules/user/user.routes.ts";
const router = Router();

router.use("/trains", trainRouter);
router.use("/payments", paymentRouter);
router.use("/availability", availabilityRouter);
router.use("/users", userRouter);
router.use("/schedules", scheduleRouter);

export default router;
