const request = require("supertest");
const app = require("../../src/app");

// Create a reusable HTTP testing client.
const api = request(app);

module.exports = api;