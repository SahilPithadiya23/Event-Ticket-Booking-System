
class EventRepository {
    // Inject Event model into the repository.
    constructor(EventModel) {
        this.Event = EventModel;
    }

    // Create a new event.
    create(data) {
        return this.Event.create(data);
    }

    // Find an event using its MongoDB ID.
    async findById(eventId, session = null) {
        let query = this.Event.findById(eventId);

        if (session) {
            query = query.session(session);
        }

        return query;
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
        return this.Event.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true
        });
    }

    // Delete an event.
    deleteById(id) {
        return this.Event.findByIdAndDelete(id);
    }

    // Find upcoming events with pagination.
    findUpcoming(filters, { page, limit }) {
        return this.Event.find(filters)
            .sort({ dateTime: 1 })
            .skip((page - 1) * limit)
            .limit(limit);
    }

    // Count upcoming events.
    countUpcoming(filters) {
        return this.Event.countDocuments(filters);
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
