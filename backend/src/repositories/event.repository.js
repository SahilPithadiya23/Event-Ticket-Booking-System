
const Event = require("../models/event.model");

// Repository isolates MongoDB queries from business logic.
class EventRepository {
    // Inject Event model into the repository.
    constructor(EventModel = Event) {
        this.Event = EventModel;
    }

    // Create a new event.
    async create(data) {
        const event = await this.Event.create(data);

        // Return the event with its category details.
        return this.Event.findById(event._id)
            .populate("category", "name description");
    }

    // Find an event using its MongoDB ID.
    async findById(eventId, session = null) {
        let query = this.Event.findById(eventId);

        if (session) {
            query = query.session(session);
        }

        return query.populate("category", "name description");
    }

    // Find an event using its event code.
    findByEventCode(eventCode, excludeId = null) {
        const filter = {
            eventCode: eventCode.toUpperCase()
        };

        if (excludeId) {
            filter._id = { $ne: excludeId };
        }

        return this.Event.findOne(filter);
    }

    // Update an existing event.
    updateById(id, updates) {
        return this.Event.findByIdAndUpdate(
            id,
            updates,
            {
                new: true,
                runValidators: true
            }
        ).populate("category", "name description");
    }

    // Delete an event.
    deleteById(id) {
        return this.Event.findByIdAndDelete(id);
    }

    // Find upcoming events with pagination.
    findUpcoming(filters, { page, limit }) {
        return this.Event.find(filters)
            .populate("category", "name description")
            .sort({ dateTime: 1 })
            .skip((page - 1) * limit)
            .limit(limit);
    }

    // Count upcoming events.
    countUpcoming(filters) {
        return this.Event.countDocuments(filters);
    }

    // Count events referencing a particular category.
    countByCategoryId(categoryId) {
        return this.Event.countDocuments({
            category: categoryId
        });
    }

    // Atomically reserve seats to prevent overselling.
    async reserveSeats(eventId, tickets, session) {
        return this.Event.findOneAndUpdate(
            {
                _id: eventId,
                availableSeats: { $gte: tickets },
                dateTime: { $gt: new Date() },
                isActive: { $ne: false }
            },
            {
                $inc: {
                    availableSeats: -tickets
                }
            },
            {
                new: true,
                session,
                runValidators: true
            }
        );
    }

    // Add seats to an existing event.
    addSeats(eventId, seats) {
        return this.Event.findByIdAndUpdate(
            eventId,
            {
                $inc: {
                    totalSeats: seats,
                    availableSeats: seats
                }
            },
            {
                new: true,
                runValidators: true
            }
        );
    }

    // Restore seats after cancellation.
    async restoreSeats(eventId, tickets, session) {
        return this.Event.findByIdAndUpdate(
            eventId,
            {
                $inc: {
                    availableSeats: tickets
                }
            },
            {
                new: true,
                session,
                runValidators: true
            }
        );
    }
}

module.exports = EventRepository;
