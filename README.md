# 🎟️ Event Ticket Booking System

![Concert banner](frontend/public/images/concert-bg.jpg)

A full-stack app to discover events, book tickets and manage seats, built as a TDD kata.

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

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB
- **Auth:** JWT and bcrypt
- **Testing:** Jest, Supertest, Vitest, React Testing Library

The backend is layered: `Route → Controller → Service → Repository → MongoDB`.

## Getting Started

**Prerequisites:** Node.js 20.19+ or 22.12+, and MongoDB as a **replica set** (required for transactions). MongoDB Atlas works out of the box. For a local server, start it with `mongod --replSet rs0 --dbpath <folder>`, then run `mongosh --eval "rs.initiate()"` once.

```bash
git clone https://github.com/SahilPithadiya23/Event-Ticket-Booking-System.git
cd Event-Ticket-Booking-System
```

### Backend

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/event_ticket_booking?replicaSet=rs0
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
FRONTEND_URL=http://localhost:5173
```

```bash
cd backend
npm install
npm run dev
```

### Frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### Admin account

Register in the app, connect with `mongosh "<your MONGO_URI>"`, then run:

```javascript
db.users.updateOne({ email_id: 'admin@example.com' }, { $set: { role: 'admin' } })
```

Log in again and create a category before adding events.

## API Endpoints

Base URL: `http://localhost:5000/api`

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Create an account |
| POST | `/auth/login` | Public | Log in |
| GET | `/auth/me` | User | Current user details |

### Events

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/events` | Public | List upcoming events |
| GET | `/events/search` | Public | Search events |
| POST | `/events` | Admin | Create an event |
| PUT | `/events/:id` | Admin | Update an event |
| DELETE | `/events/:id` | Admin | Delete an event |
| POST | `/events/:id/add-seats` | Admin | Add seats |

### Bookings

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/events/:id/book` | User | Book tickets |
| GET | `/bookings/me` | User | View your bookings |
| POST | `/bookings/:id/cancel` | Booking owner | Cancel a booking |

### Categories

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/categories` | Public | List categories |
| GET | `/categories/:id` | Admin | View a category |
| POST | `/categories` | Admin | Create a category |
| PUT | `/categories/:id` | Admin | Update a category |
| DELETE | `/categories/:id` | Admin | Delete an unused category |

## Test Report

| Suite | Tests | Result |
|---|---|---|
| Backend | 103 | ✅ Passed |
| Frontend | 42 | ✅ Passed |

Backend line coverage (`src/`): **90.12%**

```bash
cd backend && npm test
cd frontend && npm run test:run
```

## Known Limitations

- Event card images are loaded from fixed links based on category. Admins cannot add their own event images yet; this is planned.
- Event listing and search are public, not protected.

## My AI Usage

| Tool | Used for |
|---|---|
| ChatGPT | Backend and frontend code |
| Claude | Folder structure and documentation |

Prompts described each module's fields and rules, and asked for SOLID principles and TDD. Chat history is in [`prompts/`](prompts/).
