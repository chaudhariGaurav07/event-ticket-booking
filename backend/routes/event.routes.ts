
import { Router } from "express";
import {
  createEventController,
  listEventsController,
  getEventController,
  updateEventController,
  deleteEventController,
} from "../controllers/event.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorizeAdmin } from "../middleware/admin.middleware";

const router = Router();

router.get("/", listEventsController);
router.get("/:id", getEventController);

router.post(
  "/",
  authenticate,
  authorizeAdmin,
  createEventController
);

router.patch(
  "/:id",
  authenticate,
  authorizeAdmin,
  updateEventController
);

router.delete(
  "/:id",
  authenticate,
  authorizeAdmin,
  deleteEventController
);

export default router;
