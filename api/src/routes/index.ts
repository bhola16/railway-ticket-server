import { Router } from "express";
import { availabilityRouter } from "../modules/availability/availability.route.ts";
import { trainRouter } from "../modules/train/train.routes.ts";
import { paymentRouter } from "../modules/payment/payment.routes.ts";
import { userRouter } from "../modules/user/user.routes.ts";
const router = Router();

router.use("/trains", trainRouter);
router.use("/payments", paymentRouter );
router.use("/availability", availabilityRouter);
router.use("/users", userRouter);

export default router;
