# 🎟️ Event Ticket Booking System

A full-stack web application for discovering events, booking tickets and managing event inventory. Built as a TDD kata with a layered Express API, MongoDB and a React single-page application.

## Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [Business Rules](#business-rules)
- [Screenshots](#screenshots)
- [Test Report](#test-report)
- [Known Limitations](#known-limitations)
- [My AI Usage](#my-ai-usage)

## Features

**Visitors**
- Browse upcoming events
- Search by event name and filter by category or start date
- Register and log in

**Users**
- Book one or more tickets for an event
- View booking history on the **My Bookings** page
- Cancel their own bookings before the event starts

**Admins**
- Create, update and delete events
- Add seats to an existing event
- Create event categories

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS 4, React Router, Axios, Lucide, Sonner |
| Backend | Node.js, Express 5, Mongoose 8 |
| Database | MongoDB (replica set, required for transactions) |
| Authentication | JSON Web Tokens, bcrypt password hashing |
| Validation | Zod, express-validator |
| Testing | Jest, Supertest, MongoDB Memory Server, Vitest, React Testing Library |

## Architecture

The backend separates responsibilities into layers, with repositories and services injected through constructors.

```
Request → Route → Middleware / Validator → Controller → Service → Repository → MongoDB
```

```
.
├── backend/
│   ├── src/
│   │   ├── config/         # Database connection
│   │   ├── controllers/    # HTTP request and response handling
│   │   ├── middlewares/    # Authentication, authorization, errors
│   │   ├── models/         # Mongoose schemas
│   │   ├── repositories/   # Database queries
│   │   ├── routes/         # Endpoints and dependency wiring
│   │   ├── services/       # Business rules
│   │   ├── utils/          # Errors, hashing, tokens
│   │   └── validators/     # Request validation
│   └── tests/              # Unit and integration tests
├── frontend/
│   └── src/
│       ├── components/     # Reusable UI
│       ├── hooks/          # Data-loading hooks
│       ├── pages/          # Route-level screens
│       ├── services/       # API client
│       ├── tests/          # Component, page and service tests
│       └── utils/          # Formatting, validation, auth storage
└── prompts/                # AI chat history
```

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm
- MongoDB running as a **replica set** (MongoDB Atlas works out of the box)

> Booking and cancellation use MongoDB transactions, which do not work on a standalone MongoDB server.

Use either of these:

**Option A: MongoDB Atlas (cloud).** Create a free cluster and use its connection string as `MONGO_URI`.

**Option B: Local MongoDB.** Install MongoDB Community Server and `mongosh`, then stop any MongoDB service already using port 27017. Start the server as a replica set:

```bash
mkdir mongo-data
mongod --replSet rs0 --dbpath mongo-data --port 27017
```

Keep it running. In a second terminal, initialise the replica set (first time only):

```bash
mongosh --eval "rs.initiate()"
```

### 1. Clone the repository

```bash
git clone https://github.com/SahilPithadiya23/Event-Ticket-Booking-System.git
cd Event-Ticket-Booking-System
```

### 2. Start the backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/event_ticket_booking?replicaSet=rs0
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
FRONTEND_URL=http://localhost:5173
```

```bash
npm run dev      # development, with auto-reload
npm start        # production mode
```

The API runs at `http://localhost:5000`.

### 3. Start the frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173`. The API address defaults to `http://localhost:5000/api`. To change it, create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Create an admin account

New accounts always get the `user` role. Register through the app, then connect to your database with `mongosh "<your MONGO_URI>"` and promote that account:

```javascript
db.users.updateOne({ email_id: 'admin@example.com' }, { $set: { role: 'admin' } })
```

Log out and log in again. Then **create at least one category** before adding events.

## API Reference

Base URL: `http://localhost:5000/api`

Protected endpoints require the header `Authorization: Bearer <token>`.

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Create an account |
| POST | `/auth/login` | Public | Log in and receive a token |
| GET | `/auth/me` | User | Current user's details |

### Events

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/events` | Public | List upcoming events |
| GET | `/events/search` | Public | Search upcoming events |
| POST | `/events` | Admin | Create an event |
| PUT | `/events/:id` | Admin | Update an event |
| DELETE | `/events/:id` | Admin | Delete an event |
| POST | `/events/:id/add-seats` | Admin | Add seats |
| POST | `/events/:id/book` | User | Book tickets |

**Search parameters:** `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`, `page` (default 1), `limit` (default 10, maximum 100).

```
GET /api/events/search?category=concert&minPrice=500&maxPrice=2000
```

### Bookings

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/bookings/me` | User | List your bookings |
| POST | `/bookings/:id/cancel` | Booking owner | Cancel a booking |

### Categories

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/categories` | Public | List categories |
| GET | `/categories/:id` | Admin | Get one category |
| POST | `/categories` | Admin | Create a category |
| PUT | `/categories/:id` | Admin | Update a category |
| DELETE | `/categories/:id` | Admin | Delete an unused category |

### Example requests

Register:

```json
{
  "firstName": "Asha",
  "lastName": "Patel",
  "mobileNo": "9876543210",
  "email_id": "asha@example.com",
  "password": "Secure@123"
}
```

Create an event (the category must already exist):

```json
{
  "eventCode": "CON001",
  "name": "Live Music Night",
  "venue": "City Auditorium",
  "category": "concert",
  "dateTime": "2027-03-20T18:30:00.000Z",
  "ticketPrice": 999,
  "totalSeats": 200
}
```

Book tickets:

```json
{ "tickets": 2 }
```

## Business Rules

- Event codes are unique and stored in uppercase.
- Events must be created with a future date and time.
- Ticket quantities must be positive whole numbers and cannot exceed the available seats.
- Past events cannot be booked.
- Each booking stores the ticket price at the time of purchase, the total price, the booking time and a status.
- Only the booking owner can cancel, only before the event starts, and only once.
- Cancelling returns the tickets to the available seats.
- Seat updates during booking and cancellation run inside transactions to prevent overselling.
- A category in use by an event cannot be deleted.

## Screenshots

| Home | Booking |
|---|---|
| ![Home page](docs/screenshots/home.png) | ![Booking dialog](docs/screenshots/booking.png) |

| My Bookings | Admin: Manage Events |
|---|---|
| ![My bookings page](docs/screenshots/my-bookings.png) | ![Admin event management](docs/screenshots/admin-events.png) |

## Test Report

Run on 13 December 2026 with Node.js 22 and MongoDB 7.0.

| Suite | Test files | Tests | Result |
|---|---|---|---|
| Backend (unit and integration) | 10 | 103 | ✅ All passed |
| Frontend | 9 | 42 | ✅ All passed |
| **Total** | **19** | **145** | **✅ All passed** |

**Backend coverage (`src/` only)**

| Statements | Branches | Functions | Lines |
|---|---|---|---|
| 90.01% | 74.33% | 92.85% | 90.12% |

Frontend coverage has not been measured.

### Running the tests

```bash
# Backend
cd backend
npm test                  # all tests
npm run test:unit         # unit tests
npm run test:integration  # integration tests
npm test -- --coverage --collectCoverageFrom="src/**/*.js"

# Frontend
cd frontend
npm run test:run
```

The backend tests start their own temporary MongoDB replica set. The first run downloads the MongoDB binary, so it needs an internet connection.

## Known Limitations

- Event listing and search are public, although the assessment lists event endpoints as protected.
- The API supports venue, end date and price range filters, but the UI does not expose them yet.
- The event list shows only upcoming events. The **Book** button is disabled for sold-out events but does not separately check whether an event has started while the page is open.
- **My Bookings** shows the cancel button for confirmed bookings even after the event has started. The API rejects such requests.
- Deleting an event does not cancel or remove its existing bookings.

## My AI Usage

### Tools used

- **ChatGPT**: code generation across the backend and frontend
- **Claude**: initial folder structure and drafting this README

### How I used them

| Area | Tool | Chat history |
|---|---|---|
| Folder structure | Claude | `prompts/folder_structure.txt` |
| Registration and login API | ChatGPT | `prompts/register_login_backend.txt` |
| Event API | ChatGPT | `prompts/event_backend.txt` |
| Category API | ChatGPT | `prompts/category_backend.txt` |
| Booking API | ChatGPT | `prompts/booking_backend.txt` |
| Registration and login UI | ChatGPT | `prompts/register_login_frontend.txt` |
| Home page, navbar and footer | ChatGPT | `prompts/homepage_frontend.txt` |
| Booking UI | ChatGPT | `prompts/bookingmodel_frontend.txt` |
| Admin event management UI | ChatGPT | `prompts/adminEvent_frontend.txt` |

My prompts asked for SOLID principles and a test-driven approach, and described the fields and rules each module needed.

### Reflection

AI tools sped up scaffolding, repetitive code and test setup, which left more time for connecting the modules and checking behaviour against the requirements. The generated code still needed review: passing tests did not guarantee that every requirement was covered, as the known limitations above show.
