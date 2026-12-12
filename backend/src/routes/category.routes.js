
const express = require("express");

const Category = require("../models/category.model");
const Event = require("../models/event.model");

const CategoryRepository =
    require("../repositories/category.repository");

const EventRepository =
    require("../repositories/event.repository");

const CategoryService =
    require("../services/category.service");

const CategoryController =
    require("../controllers/category.controller");

// Use your existing JWT authentication middleware.
const authenticate = require("../middlewares/auth.middleware");
const authorizeAdmin = require("../middlewares/authorizeAdmin");

const {
    createCategorySchema,
    updateCategorySchema,
    categoryIdSchema,
    validate,
    validateParams
} = require("../validators/category.validator");

// Composition root: create and inject dependencies.
const router = express.Router();

const categoryRepository = new CategoryRepository(Category);
const eventRepository = new EventRepository(Event);

const categoryService = new CategoryService({
    categoryRepository,
    eventRepository
});

const categoryController = new CategoryController({
    categoryService
});

// All category management operations require an admin.
router.use(authenticate, authorizeAdmin);

// Get all categories.
router.get("/", categoryController.list);

// Get category by ID.
router.get(
    "/:id",
    validateParams(categoryIdSchema),
    categoryController.getById
);

// Create category.
router.post(
    "/",
    validate(createCategorySchema),
    categoryController.create
);

// Update category.
router.put(
    "/:id",
    validateParams(categoryIdSchema),
    validate(updateCategorySchema),
    categoryController.update
);

// Delete category.
router.delete(
    "/:id",
    validateParams(categoryIdSchema),
    categoryController.remove
);

module.exports = router;
