const ApiError = require("../utils/ApiError");

// Service contains event business rules and depends on an injected repository.
class EventService {
    constructor({ eventRepository, clock = () => new Date() }) {
        this.eventRepository = eventRepository;
        this.clock = clock;
    }

    async createEvent(input) {
        const eventCode = input.eventCode.trim().toUpperCase();

        if (new Date(input.dateTime) <= this.clock()) {
            throw new ApiError(400, "Event date and time must be in the future.");
        }
        if (!Number.isInteger(input.totalSeats) || input.totalSeats < 1) {
            throw new ApiError(400, "Total seats must be a positive whole number.");
        }
        if (input.ticketPrice < 0) {
            throw new ApiError(400, "Ticket price cannot be negative.");
        }
        if (await this.eventRepository.findByEventCode(eventCode)) {
            throw new ApiError(409, "Event code already exists.");
        }

        // Ignore client-supplied availableSeats and isActive values.
        return this.eventRepository.create({
            eventCode,
            name: input.name.trim(),
            venue: input.venue.trim(),
            category: input.category,
            dateTime: new Date(input.dateTime),
            ticketPrice: input.ticketPrice,
            totalSeats: input.totalSeats,
            availableSeats: input.totalSeats,
            isActive: true
        });
    }

    async updateEvent(id, input) {
        const existing = await this.eventRepository.findById(id);
        if (!existing) throw new ApiError(404, "Event not found.");

        const updates = { ...input };
        delete updates.availableSeats;
        delete updates.totalSeats;
        delete updates.isActive;

        if (updates.eventCode) {
            updates.eventCode = updates.eventCode.trim().toUpperCase();
            if (await this.eventRepository.findByEventCode(updates.eventCode, id)) {
                throw new ApiError(409, "Event code already exists.");
            }
        }
        if (updates.name) updates.name = updates.name.trim();
        if (updates.venue) updates.venue = updates.venue.trim();
        if (updates.dateTime) {
            if (new Date(updates.dateTime) <= this.clock()) {
                throw new ApiError(400, "Event date and time must be in the future.");
            }
            updates.dateTime = new Date(updates.dateTime);
        }
        if (updates.ticketPrice !== undefined && updates.ticketPrice < 0) {
            throw new ApiError(400, "Ticket price cannot be negative.");
        }

        return this.eventRepository.updateById(id, updates);
    }

    async deleteEvent(id) {
        const deleted = await this.eventRepository.deleteById(id);
        if (!deleted) throw new ApiError(404, "Event not found.");
        return deleted;
    }

    async getUpcomingEvents(query = {}) {
        const now = this.clock();
        const filters = { isActive: true, dateTime: { $gt: now } };

        if (query.name) filters.name = { $regex: this.escapeRegex(query.name.trim()), $options: "i" };
        if (query.category) filters.category = query.category.toLowerCase();
        if (query.venue) filters.venue = { $regex: this.escapeRegex(query.venue.trim()), $options: "i" };

        if (query.startDate || query.endDate) {
            filters.dateTime = { ...filters.dateTime };
            if (query.startDate) {
                const start = new Date(query.startDate);
                if (Number.isNaN(start.getTime())) throw new ApiError(400, "Invalid startDate.");
                filters.dateTime.$gte = start > now ? start : now;
            }
            if (query.endDate) {
                const end = new Date(query.endDate);
                if (Number.isNaN(end.getTime())) throw new ApiError(400, "Invalid endDate.");
                end.setHours(23, 59, 59, 999);
                filters.dateTime.$lte = end;
            }
            if (filters.dateTime.$gte && filters.dateTime.$lte &&
                filters.dateTime.$gte > filters.dateTime.$lte) {
                throw new ApiError(400, "startDate must be before endDate.");
            }
        }

        if (query.minPrice !== undefined || query.maxPrice !== undefined) {
            const price = {};
            if (query.minPrice !== undefined) price.$gte = Number(query.minPrice);
            if (query.maxPrice !== undefined) price.$lte = Number(query.maxPrice);
            if (Object.values(price).some(Number.isNaN) ||
                (price.$gte !== undefined && price.$gte < 0) ||
                (price.$lte !== undefined && price.$lte < 0) ||
                (price.$gte !== undefined && price.$lte !== undefined && price.$gte > price.$lte)) {
                throw new ApiError(400, "Invalid price range.");
            }
            filters.ticketPrice = price;
        }

        const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
        const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 10));
        const [events, total] = await Promise.all([
            this.eventRepository.findUpcoming(filters, { page, limit }),
            this.eventRepository.countUpcoming(filters)
        ]);

        return { events, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
    }

    // Escape user text so search input is treated literally, not as regex syntax.
    escapeRegex(value) {
        return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }
}

module.exports = EventService;
