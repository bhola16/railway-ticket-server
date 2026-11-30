import { Router } from "express";
import { availabilityRouter } from "../modules/availability/availability.route.ts";
import { trainRouter } from "../modules/train/train.routes.ts";
import { paymentRouter } from "../modules/payment/payment.routes.ts";
const router = Router();

router.use("/trains", trainRouter);
router.use("/payments", paymentRouter );
router.use("/availability", availabilityRouter);

export default router;
