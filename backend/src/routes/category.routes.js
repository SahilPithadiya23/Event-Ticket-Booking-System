
const express = require("express");

const Category = require("../models/category.model");
const Event = require("../models/event.model");

const CategoryRepository = require("../repositories/category.repository");
const EventRepository = require("../repositories/event.repository");

const CategoryService = require("../services/category.service");
const CategoryController = require("../controllers/category.controller");

const authenticate = require("../middlewares/auth.middleware");
const authorizeAdmin = require("../middlewares/authorizeAdmin");

const {
    createCategorySchema,
    updateCategorySchema,
    categoryIdSchema,
    validate,
    validateParams
} = require("../validators/category.validator");

const router = express.Router();

// Repositories
const categoryRepository = new CategoryRepository(Category);
const eventRepository = new EventRepository(Event);

// Service
const categoryService = new CategoryService({
    categoryRepository,
    eventRepository
});

// Controller
const categoryController = new CategoryController({
    categoryService
});

// PUBLIC ROUTES
router.get("/", categoryController.list);

// ADMIN ONLY ROUTES
router.use(authenticate, authorizeAdmin);

router.get(
    "/:id",
    validateParams(categoryIdSchema),
    categoryController.getById
);

router.post(
    "/",
    validate(createCategorySchema),
    categoryController.create
);

router.put(
    "/:id",
    validateParams(categoryIdSchema),
    validate(updateCategorySchema),
    categoryController.update
);

router.delete(
    "/:id",
    validateParams(categoryIdSchema),
    categoryController.remove
);

module.exports = router;
