
const EventService = require("../../src/services/event.service");

describe("EventService - Dynamic Categories", () => {
    let eventRepository;
    let categoryRepository;
    let service;

    const future = "2030-05-20T10:00:00.000Z";

    beforeEach(() => {
        eventRepository = {
            findByEventCode: jest.fn().mockResolvedValue(null),
            create: jest.fn(async data => data),
            findById: jest.fn().mockResolvedValue({
                _id: "event-1"
            }),
            updateById: jest.fn(),
            deleteById: jest.fn(),
            findUpcoming: jest.fn().mockResolvedValue([]),
            countUpcoming: jest.fn().mockResolvedValue(0)
        };

        categoryRepository = {
            findByName: jest.fn().mockResolvedValue({
                _id: "cat-123",
                name: "concert"
            }),
            findAll: jest.fn()
        };

        service = new EventService({
            eventRepository,
            categoryRepository,
            clock: () => new Date("2029-01-01T00:00:00.000Z")
        });
    });

    test("should resolve category name into MongoDB ObjectId", async () => {
        await service.createEvent({
            eventCode: "EVT101",
            name: "Music Night",
            venue: "Ahmedabad",
            category: "concert",
            dateTime: future,
            ticketPrice: 500,
            totalSeats: 100
        });

        expect(categoryRepository.findByName)
            .toHaveBeenCalledWith("concert");

        expect(eventRepository.create).toHaveBeenCalledWith(
            expect.objectContaining({
                category: "cat-123"
            })
        );
    });

    test("should reject nonexistent category", async () => {
        categoryRepository.findByName.mockResolvedValue(null);

        await expect(
            service.createEvent({
                eventCode: "EVT102",
                name: "Music Night",
                venue: "Ahmedabad",
                category: "festival",
                dateTime: future,
                ticketPrice: 500,
                totalSeats: 100
            })
        ).rejects.toMatchObject({
            statusCode: 404
        });

        expect(eventRepository.create).not.toHaveBeenCalled();
    });

    test("should resolve category name while updating event", async () => {
        await service.updateEvent("event-1", {
            category: "concert"
        });

        expect(eventRepository.updateById).toHaveBeenCalledWith(
            "event-1",
            expect.objectContaining({
                category: "cat-123"
            })
        );
    });
});
