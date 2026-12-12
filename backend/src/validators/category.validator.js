
const { z } = require("zod");

// Validate category creation.
const createCategorySchema = z.object({
    name: z.string()
        .trim()
        .min(2, "Category name must contain at least 2 characters.")
        .max(50, "Category name cannot exceed 50 characters."),

    description: z.string()
        .trim()
        .max(200, "Description cannot exceed 200 characters.")
        .optional()
        .default("")
}).strict();

// Validate category updates.
const updateCategorySchema = z.object({
    name: z.string()
        .trim()
        .min(2)
        .max(50)
        .optional(),

    description: z.string()
        .trim()
        .max(200)
        .optional()
}).strict().refine(
    data => Object.keys(data).length > 0,
    {
        message: "At least one field is required."
    }
);

// Validate MongoDB ObjectId parameters.
const categoryIdSchema = z.object({
    id: z.string().regex(
        /^[0-9a-fA-F]{24}$/,
        "Invalid category ID."
    )
});

// Reusable Zod middleware.
const validate = schema => (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({
            success: false,
            message: "Validation failed.",
            errors: result.error.flatten().fieldErrors
        });
    }

    req.body = result.data;
    next();
};

// Validate route parameters.
const validateParams = schema => (req, res, next) => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
        return res.status(400).json({
            success: false,
            message: "Validation failed.",
            errors: result.error.flatten().fieldErrors
        });
    }

    req.params = result.data;
    next();
};

module.exports = {
    createCategorySchema,
    updateCategorySchema,
    categoryIdSchema,
    validate,
    validateParams
};
