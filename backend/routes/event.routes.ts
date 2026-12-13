
import { Router } from "express";
import {
  createEventController,
  listEventsController,
  searchEventsController,
  getEventController,
  updateEventController,
  addSeatsController,
  deleteEventController,
} from "../controllers/event.controller";
import { createBookingController } from "../controllers/booking.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorizeAdmin } from "../middleware/admin.middleware";

const router = Router();

router.get("/", listEventsController);
router.get("/search", searchEventsController);
router.get("/:id", getEventController);

router.post(
  "/",
  authenticate,
  authorizeAdmin,
  createEventController
);

router.put(
  "/:id",
  authenticate,
  authorizeAdmin,
  updateEventController
);

router.patch(
  "/:id",
  authenticate,
  authorizeAdmin,
  updateEventController
);

router.post(
  "/:id/add-seats",
  authenticate,
  authorizeAdmin,
  addSeatsController
);

router.post(
  "/:id/book",
  authenticate,
  createBookingController
);

router.delete(
  "/:id",
  authenticate,
  authorizeAdmin,
  deleteEventController
);

export default router;
