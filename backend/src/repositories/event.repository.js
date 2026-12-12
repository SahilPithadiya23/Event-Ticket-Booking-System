// Repository isolates Mongoose queries from business rules in the service.
class EventRepository {
    constructor(EventModel) {
        this.Event = EventModel;
    }

    create(data) {
        return this.Event.create(data);
    }

    findById(id) {
        return this.Event.findById(id);
    }

    findByEventCode(eventCode, excludeId = null) {
        const filter = { eventCode: eventCode.toUpperCase() };
        if (excludeId) filter._id = { $ne: excludeId };
        return this.Event.findOne(filter);
    }

    updateById(id, updates) {
        return this.Event.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true
        });
    }

    deleteById(id) {
        return this.Event.findByIdAndDelete(id);
    }

    findUpcoming(filters, { page, limit }) {
        return this.Event.find(filters)
            .sort({ dateTime: 1 })
            .skip((page - 1) * limit)
            .limit(limit);
    }

    countUpcoming(filters) {
        return this.Event.countDocuments(filters);
    }
}

module.exports = EventRepository;
