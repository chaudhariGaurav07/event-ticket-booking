import { Router } from "express";
import {
  createBookingController,
  getMyBookingsController,
  cancelBookingController,
} from "../controllers/booking.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

//all booking routes require authentication.
router.use(authenticate);

router.post("/:eventId",createBookingController);

router.get("/my", getMyBookingsController);

router.patch("/:id/cancel", cancelBookingController);

export default router;
