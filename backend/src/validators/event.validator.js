
const { z } = require("zod");

// Category name is resolved from MongoDB by the service.
// Do not maintain a hard-coded category enum here.
const categoryName = z.string()
    .trim()
    .min(2, "Category name is required.")
    .max(50);

const createEventSchema = z.object({
    eventCode: z.string().trim().min(3).max(30),

    name: z.string().trim().min(1).max(120),

    venue: z.string().trim().min(1).max(150),

    category: categoryName,

    dateTime: z.string().datetime(),

    ticketPrice: z.coerce.number().finite().min(0),

    totalSeats: z.coerce.number().int().min(1)
}).strict();

const updateEventSchema = z.object({
    eventCode: z.string().trim().min(3).max(30).optional(),

    name: z.string().trim().min(1).max(120).optional(),

    venue: z.string().trim().min(1).max(150).optional(),

    category: categoryName.optional(),

    dateTime: z.string().datetime().optional(),

    ticketPrice: z.coerce.number().finite().min(0).optional()
}).strict().refine(
    data => Object.keys(data).length > 0,
    {
        message: "At least one field is required."
    }
);

// Reusable Zod validation middleware.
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

module.exports = {
    createEventSchema,
    updateEventSchema,
    validate
};
