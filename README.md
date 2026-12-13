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
- Public event listing and event details.
- Search events by title, description, venue, or event code.
- Admin-only event creation, updating, and deletion.
- Unique event codes.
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
git clone <YOUR_REPOSITORY_URL>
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
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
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
| GET | `/events/:id` | Public |
| POST | `/events` | Admin |
| PATCH | `/events/:id` | Admin |
| DELETE | `/events/:id` | Admin |

The event listing endpoint supports a `search` query parameter.

### Bookings

| Method | Endpoint | Access |
|---|---|---|
| POST | `/bookings/:eventId` | Authenticated |
| GET | `/bookings/my` | Authenticated |
| PATCH | `/bookings/:id/cancel` | Authenticated |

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

## AI Usage

AI tools were used as development assistance during the project.

The `prompts/` directory contains relevant AI prompts and development conversation records. The developer remains responsible for reviewing, understanding, testing, and validating the implementation.

## Screenshots

Application screenshots are maintained in the `screenshots/` directory.

