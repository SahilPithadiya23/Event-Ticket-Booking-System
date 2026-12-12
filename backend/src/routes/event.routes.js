
const express = require("express");

const Event = require("../models/event.model");
const Category = require("../models/category.model");

const EventRepository =
    require("../repositories/event.repository");

const CategoryRepository =
    require("../repositories/category.repository");

const EventService =
    require("../services/event.service");

const EventController =
    require("../controllers/event.controller");

const authenticate =
    require("../middlewares/auth.middleware");

const authorizeAdmin =
    require("../middlewares/authorizeAdmin");

const {
    createEventSchema,
    updateEventSchema,
    validate
} = require("../validators/event.validator");

// Composition root wires all dependencies together.
const router = express.Router();

// Create repositories.
const eventRepository = new EventRepository(Event);
const categoryRepository = new CategoryRepository(Category);

// Inject both repositories into EventService.
const eventService = new EventService({
    eventRepository,
    categoryRepository
});

// Inject service into controller.
const eventController = new EventController({
    eventService
});

// Register /search before /:id.
router.get("/", authenticate, eventController.list);

router.get("/search", authenticate, eventController.list);

router.post(
    "/",
    authenticate,
    authorizeAdmin,
    validate(createEventSchema),
    eventController.create
);

router.put(
    "/:id",
    authenticate,
    authorizeAdmin,
    validate(updateEventSchema),
    eventController.update
);

router.delete(
    "/:id",
    authenticate,
    authorizeAdmin,
    eventController.remove
);

module.exports = router;
