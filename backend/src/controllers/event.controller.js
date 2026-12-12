// Controller translates HTTP requests into service calls and HTTP responses.
class EventController {
    constructor({ eventService }) {
        this.eventService = eventService;
        this.create = this.create.bind(this);
        this.update = this.update.bind(this);
        this.remove = this.remove.bind(this);
        this.list = this.list.bind(this);
    }

    async create(req, res, next) {
        try {
            const event = await this.eventService.createEvent(req.body);
            res.status(201).json({ success: true, message: "Event created.", data: event });
        } catch (error) { next(error); }
    }

    async update(req, res, next) {
        try {
            const event = await this.eventService.updateEvent(req.params.id, req.body);
            res.status(200).json({ success: true, message: "Event updated.", data: event });
        } catch (error) { next(error); }
    }

    async remove(req, res, next) {
        try {
            await this.eventService.deleteEvent(req.params.id);
            res.status(200).json({ success: true, message: "Event deleted." });
        } catch (error) { next(error); }
    }

    async list(req, res, next) {
        try {
            const result = await this.eventService.getUpcomingEvents(req.query);
            res.status(200).json({ success: true, ...result });
        } catch (error) { next(error); }
    }
}

module.exports = EventController;
