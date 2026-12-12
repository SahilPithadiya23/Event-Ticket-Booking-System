// Shared valid event payload prevents repeated test fixture definitions.
const validEvent = (overrides = {}) => ({
    eventCode: "EVT-100",
    name: "Test Concert",
    venue: "Ahmedabad Arena",
    category: "concert",
    dateTime: "2030-05-20T10:00:00.000Z",
    ticketPrice: 500,
    totalSeats: 100,
    ...overrides
});

module.exports = { validEvent };
