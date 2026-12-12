const { z } = require("zod");

// Request validation rejects malformed input before it reaches business logic.
const categories = ["concert", "conference", "sports", "theatre"];

const createEventSchema = z.object({
    eventCode: z.string().trim().min(3).max(30),
    name: z.string().trim().min(1).max(120),
    venue: z.string().trim().min(1).max(150),
    category: z.enum(categories),
    dateTime: z.string().datetime(),
    ticketPrice: z.coerce.number().finite().min(0),
    totalSeats: z.coerce.number().int().min(1)
}).strict();

const updateEventSchema = z.object({
    eventCode: z.string().trim().min(3).max(30).optional(),
    name: z.string().trim().min(1).max(120).optional(),
    venue: z.string().trim().min(1).max(150).optional(),
    category: z.enum(categories).optional(),
    dateTime: z.string().datetime().optional(),
    ticketPrice: z.coerce.number().finite().min(0).optional()
}).strict().refine(value => Object.keys(value).length > 0, {
    message: "At least one field is required."
});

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

module.exports = { createEventSchema, updateEventSchema, validate };
