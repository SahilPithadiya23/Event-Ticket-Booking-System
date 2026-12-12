const EventService = require("../../src/services/event.service");
const ApiError = require("../../src/utils/ApiError");

// Unit tests mock the repository so only service business rules are tested.
describe("EventService", () => {
    let repository;
    let service;
    const future = "2030-05-20T10:00:00.000Z";

    beforeEach(() => {
        repository = {
            findByEventCode: jest.fn().mockResolvedValue(null),
            create: jest.fn(async data => data),
            findById: jest.fn().mockResolvedValue({ _id: "event-1" }),
            updateById: jest.fn(async (id, data) => ({ _id: id, ...data })),
            deleteById: jest.fn().mockResolvedValue({ _id: "event-1" }),
            findUpcoming: jest.fn().mockResolvedValue([]),
            countUpcoming: jest.fn().mockResolvedValue(0)
        };
        service = new EventService({
            eventRepository: repository,
            clock: () => new Date("2029-01-01T00:00:00.000Z")
        });
    });

    test("creates event with uppercase code and available seats equal to total seats", async () => {
        const result = await service.createEvent({
            eventCode: "evt-101", name: "Music Night", venue: "Ahmedabad",
            category: "concert", dateTime: future, ticketPrice: 500, totalSeats: 100,
            availableSeats: 2
        });

        expect(result.eventCode).toBe("EVT-101");
        expect(result.availableSeats).toBe(100);
        expect(repository.create).toHaveBeenCalledWith(expect.objectContaining({
            totalSeats: 100, availableSeats: 100, isActive: true
        }));
    });

    test("rejects duplicate event code", async () => {
        repository.findByEventCode.mockResolvedValue({ _id: "existing" });
        await expect(service.createEvent({
            eventCode: "EVT-101", name: "Music", venue: "Hall",
            category: "concert", dateTime: future, ticketPrice: 0, totalSeats: 5
        })).rejects.toMatchObject({ statusCode: 409 });
        expect(repository.create).not.toHaveBeenCalled();
    });

    test("rejects non-whole-number seat count", async () => {
        await expect(service.createEvent({
            eventCode: "EVT-102", name: "Music", venue: "Hall",
            category: "concert", dateTime: future, ticketPrice: 0, totalSeats: 2.5
        })).rejects.toBeInstanceOf(ApiError);
    });

    test("rejects event date in the past", async () => {
        await expect(service.createEvent({
            eventCode: "EVT-103", name: "Music", venue: "Hall",
            category: "concert", dateTime: "2020-01-01T10:00:00.000Z",
            ticketPrice: 0, totalSeats: 2
        })).rejects.toMatchObject({ statusCode: 400 });
    });

    test("does not allow update request to overwrite seat counts", async () => {
        const result = await service.updateEvent("event-1", {
            name: "Updated", totalSeats: 999, availableSeats: 999
        });
        expect(repository.updateById).toHaveBeenCalledWith("event-1", { name: "Updated" });
        expect(result).not.toHaveProperty("availableSeats", 999);
    });

    test("returns 404 when updating missing event", async () => {
        repository.findById.mockResolvedValue(null);
        await expect(service.updateEvent("missing", { name: "New" }))
            .rejects.toMatchObject({ statusCode: 404 });
    });

    test("returns upcoming event list with pagination", async () => {
        const result = await service.getUpcomingEvents({ category: "concert", page: "2", limit: "5" });
        expect(repository.findUpcoming).toHaveBeenCalledWith(
            expect.objectContaining({ category: "concert", isActive: true }),
            { page: 2, limit: 5 }
        );
        expect(result.pagination).toEqual({ page: 2, limit: 5, total: 0, pages: 0 });
    });
});
