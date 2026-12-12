
const ApiError = require("../utils/ApiError");

// Event service contains event business rules.
// Repositories are injected instead of importing database models.
class EventService {
    constructor({
        eventRepository,
        categoryRepository,
        clock = () => new Date()
    }) {
        this.eventRepository = eventRepository;
        this.categoryRepository = categoryRepository;
        this.clock = clock;
    }

    // Convert category name into an existing Category document.
    async resolveCategory(categoryName) {
        const category = await this.categoryRepository.findByName(
            categoryName.trim().toLowerCase()
        );

        if (!category) {
            throw new ApiError(
                404,
                `Category '${categoryName}' does not exist.`
            );
        }

        return category._id;
    }

    // Create a new event.
    async createEvent(input) {
        const eventCode = input.eventCode.trim().toUpperCase();

        if (new Date(input.dateTime) <= this.clock()) {
            throw new ApiError(
                400,
                "Event date and time must be in the future."
            );
        }

        if (!Number.isInteger(input.totalSeats) || input.totalSeats < 1) {
            throw new ApiError(
                400,
                "Total seats must be a positive whole number."
            );
        }

        if (input.ticketPrice < 0) {
            throw new ApiError(
                400,
                "Ticket price cannot be negative."
            );
        }

        // Prevent duplicate event codes.
        if (await this.eventRepository.findByEventCode(eventCode)) {
            throw new ApiError(409, "Event code already exists.");
        }

        // Resolve category name to MongoDB ObjectId.
        const categoryId = await this.resolveCategory(input.category);

        // Ignore client-supplied availableSeats and isActive.
        return this.eventRepository.create({
            eventCode,
            name: input.name.trim(),
            venue: input.venue.trim(),
            category: categoryId,
            dateTime: new Date(input.dateTime),
            ticketPrice: input.ticketPrice,
            totalSeats: input.totalSeats,
            availableSeats: input.totalSeats,
            isActive: true
        });
    }

    // Update an existing event.
    async updateEvent(id, input) {
        const existing = await this.eventRepository.findById(id);

        if (!existing) {
            throw new ApiError(404, "Event not found.");
        }

        const updates = { ...input };

        // Clients cannot modify these protected fields.
        delete updates.availableSeats;
        delete updates.totalSeats;
        delete updates.isActive;

        if (updates.eventCode) {
            updates.eventCode = updates.eventCode.trim().toUpperCase();

            if (
                await this.eventRepository.findByEventCode(
                    updates.eventCode,
                    id
                )
            ) {
                throw new ApiError(409, "Event code already exists.");
            }
        }

        if (updates.name) {
            updates.name = updates.name.trim();
        }

        if (updates.venue) {
            updates.venue = updates.venue.trim();
        }

        // Resolve category name when category is updated.
        if (updates.category !== undefined) {
            updates.category = await this.resolveCategory(
                updates.category
            );
        }

        if (updates.dateTime) {
            if (new Date(updates.dateTime) <= this.clock()) {
                throw new ApiError(
                    400,
                    "Event date and time must be in the future."
                );
            }

            updates.dateTime = new Date(updates.dateTime);
        }

        if (
            updates.ticketPrice !== undefined &&
            updates.ticketPrice < 0
        ) {
            throw new ApiError(
                400,
                "Ticket price cannot be negative."
            );
        }

        return this.eventRepository.updateById(id, updates);
    }

    // Delete an event.
    async deleteEvent(id) {
        const deleted = await this.eventRepository.deleteById(id);

        if (!deleted) {
            throw new ApiError(404, "Event not found.");
        }

        return deleted;
    }

    // Return upcoming events with optional filters and pagination.
    async getUpcomingEvents(query = {}) {
        const now = this.clock();

        const filters = {
            isActive: true,
            dateTime: { $gt: now }
        };

        if (query.name) {
            filters.name = {
                $regex: this.escapeRegex(query.name.trim()),
                $options: "i"
            };
        }

        // Convert category name into an ObjectId for filtering.
        if (query.category) {
            filters.category = await this.resolveCategory(
                query.category
            );
        }

        if (query.venue) {
            filters.venue = {
                $regex: this.escapeRegex(query.venue.trim()),
                $options: "i"
            };
        }

        // Apply date filters.
        if (query.startDate || query.endDate) {
            filters.dateTime = { ...filters.dateTime };

            if (query.startDate) {
                const start = new Date(query.startDate);

                if (Number.isNaN(start.getTime())) {
                    throw new ApiError(400, "Invalid startDate.");
                }

                filters.dateTime.$gte = start > now ? start : now;
            }

            if (query.endDate) {
                const end = new Date(query.endDate);

                if (Number.isNaN(end.getTime())) {
                    throw new ApiError(400, "Invalid endDate.");
                }

                end.setHours(23, 59, 59, 999);
                filters.dateTime.$lte = end;
            }

            if (
                filters.dateTime.$gte &&
                filters.dateTime.$lte &&
                filters.dateTime.$gte > filters.dateTime.$lte
            ) {
                throw new ApiError(
                    400,
                    "startDate must be before endDate."
                );
            }
        }

        // Apply ticket price filters.
        if (
            query.minPrice !== undefined ||
            query.maxPrice !== undefined
        ) {
            const price = {};

            if (query.minPrice !== undefined) {
                price.$gte = Number(query.minPrice);
            }

            if (query.maxPrice !== undefined) {
                price.$lte = Number(query.maxPrice);
            }

            if (
                Object.values(price).some(Number.isNaN) ||
                (price.$gte !== undefined && price.$gte < 0) ||
                (price.$lte !== undefined && price.$lte < 0) ||
                (
                    price.$gte !== undefined &&
                    price.$lte !== undefined &&
                    price.$gte > price.$lte
                )
            ) {
                throw new ApiError(400, "Invalid price range.");
            }

            filters.ticketPrice = price;
        }

        // Pagination.
        const page = Math.max(
            1,
            Number.parseInt(query.page, 10) || 1
        );

        const limit = Math.min(
            100,
            Math.max(1, Number.parseInt(query.limit, 10) || 10)
        );

        const [events, total] = await Promise.all([
            this.eventRepository.findUpcoming(
                filters,
                { page, limit }
            ),
            this.eventRepository.countUpcoming(filters)
        ]);

        return {
            events,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        };
    }

    // Escape regex special characters in user search input.
    escapeRegex(value) {
        return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }
}

module.exports = EventService;
