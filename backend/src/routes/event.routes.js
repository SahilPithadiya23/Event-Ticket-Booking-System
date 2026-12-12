const express = require("express");
const Event = require("../models/event.model");
const EventRepository = require("../repositories/event.repository");
const EventService = require("../services/event.service");
const EventController = require("../controllers/event.controller");
const authenticate = require("../middlewares/auth.middleware"); // Reuse existing JWT middleware.
const authorizeAdmin = require("../middlewares/authorizeAdmin");
const { createEventSchema, updateEventSchema, validate } = require("../validators/event.validator");

// Composition root wires implementations together; each layer remains independently testable.
const router = express.Router();
const eventRepository = new EventRepository(Event);
const eventService = new EventService({ eventRepository });
const eventController = new EventController({ eventService });

// Register /search before /:id so "search" is never interpreted as an event ID.
router.get("/", authenticate, eventController.list);
router.get("/search", authenticate, eventController.list);
router.post("/", authenticate, authorizeAdmin, validate(createEventSchema), eventController.create);
router.put("/:id", authenticate, authorizeAdmin, validate(updateEventSchema), eventController.update);
router.delete("/:id", authenticate, authorizeAdmin, eventController.remove);

module.exports = router;
