# Event Ticket Booking System

A full-stack event ticket booking application built with React, Node.js, Express, TypeScript, and MongoDB.

Users can browse events, book tickets, view their bookings, and cancel eligible bookings. Administrators can manage events.

## Tech Stack

### Frontend
- React
- TypeScript
- Vite
- React Router
- Tailwind CSS
- Vitest
- React Testing Library

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JWT authentication
- bcryptjs
- Zod validation
- Jest and Supertest

## Project Structure

```text
event-ticket-booking/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── validators/
│   └── index.ts
├── frontend/
│   └── src/
├── prompts/
├── screenshots/
└── README.md
```

## Features

### Authentication and Authorization
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected routes.
- Role-based authorization for administrators.

### Event Management
- Public listing of upcoming events and event details.
- Search and filter events by name, venue, category, date range, and price range.
- Admin-only event creation, updating, seat replenishment (`add-seats`), and deletion.
- Unique event codes and event categories (`concert`, `conference`, `sports`, `theatre`, `workshop`, `general`).
- Seat availability tracking.

### Ticket Booking
- Authenticated users can book tickets.
- Atomic seat reservation to prevent overbooking.
- MongoDB transactions for booking consistency.
- Validation of event dates and available seats.
- Ticket price snapshot stored with each booking.

### Booking Management
- View personal bookings.
- Cancel eligible bookings.
- Only the booking owner can cancel their booking.
- Restore reserved seats after successful cancellation.
- Prevent cancellation after an event has started.

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB Atlas or a MongoDB replica set that supports transactions
- Git

### 1. Clone the repository

```bash
git clone https://github.com/chaudhariGaurav07/event-ticket-booking.git
cd event-ticket-booking
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory.

Configure the following variables:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
MONGODB_TEST_URI=your_test_database_connection_string
```

Use a separate test database for automated tests. The test database must support transactions if the tests exercise transactional booking operations.

Start the backend:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

Health check:

```text
GET http://localhost:5000/api/health
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Vite will display the local frontend URL in the terminal.

## API Endpoints

All endpoints use the `/api` prefix.

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/auth/me` | Authenticated |

### Events

| Method | Endpoint | Access |
|---|---|---|
| GET | `/events` | Public |
| GET | `/events/search` | Public |
| GET | `/events/:id` | Public |
| POST | `/events` | Admin |
| PUT / PATCH | `/events/:id` | Admin |
| POST | `/events/:id/add-seats` | Admin |
| DELETE | `/events/:id` | Admin |

`GET /events/search` supports `name`, `search`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, and `maxPrice` query parameters.

### Bookings

| Method | Endpoint | Access |
|---|---|---|
| POST | `/events/:id/book` | Authenticated |
| POST | `/bookings/:eventId` | Authenticated |
| GET | `/bookings/me` | Authenticated |
| GET | `/bookings/my` | Authenticated |
| POST / PATCH | `/bookings/:id/cancel` | Authenticated |

Protected endpoints require a bearer token:

```text
Authorization: Bearer <JWT_TOKEN>
```

New registrations receive the `user` role by default. Administrator access requires an account with the `admin` role.

## Running Tests

### Backend Tests

```bash
cd backend
npm test
```

### Backend TypeScript Build

```bash
npm run build
```

### Frontend Tests

```bash
cd frontend
npm test
```

### Frontend Production Build

```bash
npm run build
```

## Design and Implementation Notes

- Business logic is separated into service files.
- Controllers handle HTTP requests, validation, and responses.
- Middleware handles authentication and administrator authorization.
- Mongoose models define the database structure.
- Zod schemas validate incoming request data.
- MongoDB transactions keep booking and seat updates consistent.
- Atomic conditional updates ensure seats are reserved only when sufficient availability remains.

## Test Report

### Backend Test Suite (`jest --runInBand`)

- **Test Suites:** 4 passed, 4 total (`auth.test.ts`, `middleware.test.ts`, `events.test.ts`, `bookings.test.ts`)
- **Tests:** 39 passed, 39 total
- **Coverage Areas:**
  - User registration, validation, duplicate email rejection, login credentials, and JWT issuance.
  - JWT authentication and admin authorization middleware (`401`/`403` guards).
  - Event creation, unique `eventCode` enforcement, upcoming event listing, multi-criteria `/events/search` (name, venue, category, date range, price range), `PUT`/`PATCH` updates, `add-seats`, and deletion.
  - Transactional ticket booking (`POST /api/events/:id/book` & `POST /api/bookings/:eventId`), concurrent overbooking prevention, past-event rejection, invalid ticket quantity validation, `GET /api/bookings/me`, and owner-only cancellation (`POST`/`PATCH`) with seat restoration.

### Frontend Test Suite (`vitest run`)

- **Test Files:** 2 passed, 2 total (`EventCard.test.tsx`, `MyBookings.test.tsx`)
- **Tests:** 8 passed, 8 total
- **Coverage Areas:**
  - `EventCard`: renders event details, category badge, price, seats, triggers booking action, and disables booking for sold-out or past events.
  - `MyBookings`: displays user bookings, handles empty and error states, and cancels confirmed upcoming bookings via `POST /api/bookings/:id/cancel`.

## My AI Usage

### AI Tools Used
- **ChatGPT**: Brainstorming initial TDD test scenarios, reviewing React component flows, and structuring booking/cancellation logic.
- **Claude**: Assisting with authentication, authorization middleware, and Express/Mongoose event management API implementation.
- **Gemini**: Auditing the codebase against the assessment requirements, implementing remaining endpoints and frontend filters/admin seat management via Red-Green TDD, and verifying test suites and builds.

### How AI Was Used
- **Test-Driven Development**: Used AI assistants to outline edge cases (concurrent ticket booking, duplicate event codes, invalid ticket quantities, past-event guards, and multi-criteria search filters) and write failing tests prior to implementation.
- **Backend Architecture**: Generated initial boilerplate for Express controllers, Zod validators, and Mongoose models, then reviewed and refined transactional MongoDB booking/cancellation queries.
- **Frontend Implementation**: Used AI to build and iterate on React + Tailwind CSS pages (`Events`, `EventDetails`, `MyBookings`, `AdminDashboard`) and Vitest + React Testing Library specs.
- **Debugging & Verification**: Diagnosed TypeScript/ESM Jest configuration issues, installed missing frontend `axios` dependency, and verified both backend and frontend production builds.

### Reflection
AI significantly accelerated boilerplate creation, test-case brainstorming, and cross-checking edge cases across the stack. At the same time, every AI-generated suggestion required careful verification against the assessment specification and real test runs—for example, catching missing API routes (`/api/events/search`, `/api/events/:id/add-seats`, `PUT /api/events/:id`, `/api/events/:id/book`, `/api/bookings/me`), missing frontend `axios` dependency, and database transaction behavior under concurrent requests.

All raw AI conversation exports are stored in the `prompts/` directory.

## Screenshots

Application screenshots are maintained in the `screenshots/` directory.
