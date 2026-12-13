
import request from "supertest";
import jwt from "jsonwebtoken";
import { afterEach, beforeEach, describe, expect, it } from "@jest/globals";
import app from "../app";
import User from "../models/User";
import Event from "../models/Event";
import Booking from "../models/Booking";

describe("Ticket Booking API", () => {
  let userToken: string;
  let anotherUserToken: string;
  let userId: string;
  let anotherUserId: string;
  let eventId: string;

  const futureDate = () =>
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  beforeEach(async () => {
    const user = await User.create({
      name: "Booking User",
      email: "booking@test.com",
      password: "hashedpassword",
      role: "user",
    });

    const anotherUser = await User.create({
      name:"Another User",
      email:"another@test.com",
      password:"hashedpassword",
      role: "user",
    });

    userId = user._id.toString();
    anotherUserId = anotherUser._id.toString();

    userToken=jwt.sign(
      { userId, role: "user" },
      process.env.JWT_SECRET as string
    );

    anotherUserToken = jwt.sign(
      { userId: anotherUserId, role: "user" },
      process.env.JWT_SECRET as string
    );

    const event = await Event.create({
      title: "Tech Conference",
      eventCode: "TECH2027",
      description: "Technology conference",
      date: futureDate(),
      venue: "Pune",
      totalSeats: 10,
      availableSeats: 10,
      ticketPrice: 500,
    });

    eventId = event._id.toString();
  });

  afterEach(async () => {
    await Booking.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({});
  });

  it("should reject booking without authentication", async () => {
    const response = await request(app)
      .post(`/api/bookings/${eventId}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(401);
  });

it.each([
  -1,
  1.5,
  "2",
  null,
  undefined,
])("should reject invalid ticket quantity: %p", async (tickets) => {
  const response = await request(app)
    .post(`/api/bookings/${eventId}`)
    .set("Authorization", `Bearer ${userToken}`)
    .send({ tickets });

  expect(response.status).toBe(400);

  //Invalid booking requests must not change seat availability.
  const event = await Event.findById(eventId);
  expect(event?.availableSeats).toBe(10);
});


it("should prevent concurrent bookings from exceeding available seats", async () => {
  //Make only 5 seats available.
  await Event.findByIdAndUpdate(eventId, {
    totalSeats: 5,
    availableSeats: 5,
  });

  // Two users try to book 4 tickets simultaneously.
  const [responseA, responseB] = await Promise.all([
    request(app)
      .post(`/api/bookings/${eventId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 4 }),

    request(app)
      .post(`/api/bookings/${eventId}`)
      .set("Authorization", `Bearer ${anotherUserToken}`)
      .send({ tickets: 4 }),
  ]);

  // Assert: Exactly one request should succeed.
  const responses = [responseA, responseB];

  const successfulBookings = responses.filter(
    (response) => response.status === 201
  );

  const failedBookings = responses.filter(
    (response) => response.status === 400
  );

  expect(successfulBookings).toHaveLength(1);
  expect(failedBookings).toHaveLength(1);

  // Verify that seats were not oversold.
  const event = await Event.findById(eventId);

  expect(event?.availableSeats).toBe(1);

  // Verify that only one confirmed booking exists.
  const confirmedBookings = await Booking.countDocuments({
    event: eventId,
    status: "confirmed",
  });

  expect(confirmedBookings).toBe(1);
});

  it("should create a booking for an authenticated user", async () => {
    const response = await request(app)
      .post(`/api/bookings/${eventId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body.booking.tickets).toBe(2);
    expect(response.body.booking.totalPrice).toBe(1000);
    expect(response.body.booking.status).toBe("confirmed");

    const event = await Event.findById(eventId);
    expect(event?.availableSeats).toBe(8);
  });

  it("should reject booking when tickets exceed available seats", async () => {
    const response = await request(app)
      .post(`/api/bookings/${eventId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 11 });

    expect(response.status).toBe(400);

    const event = await Event.findById(eventId);
    expect(event?.availableSeats).toBe(10);
  });

  it("should reject zero or invalid ticket quantities", async () => {
    const response = await request(app)
      .post(`/api/bookings/${eventId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 0 });

    expect(response.status).toBe(400);
  });

  it("should reject bookings for past events", async () => {
    const pastEvent = await Event.create({
      title: "Past Conference",
      eventCode: "PAST2026",
      description: "Past event",
      date: new Date(Date.now() - 24 * 60 * 60 * 1000),
      venue: "Pune",
      totalSeats: 10,
      availableSeats: 10,
      ticketPrice: 500,
    });

    const response = await request(app)
      .post(`/api/bookings/${pastEvent._id}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(400);
  });

  it("should return only the logged-in user's bookings", async () => {
    await Booking.create({
      user: userId,
      event: eventId,
      tickets: 1,
      ticketPriceSnapshot: 500,
      totalPrice: 500,
    });

    await Booking.create({
      user: anotherUserId,
      event: eventId,
      tickets: 2,
      ticketPriceSnapshot: 500,
      totalPrice: 1000,
    });

    const response = await request(app)
      .get("/api/bookings/my")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings).toHaveLength(1);
  });

  it("should cancel a booking and restore seats", async () => {
    const booking = await Booking.create({
      user: userId,
      event: eventId,
      tickets: 2,
      ticketPriceSnapshot: 500,
      totalPrice: 1000,
    });

    await Event.findByIdAndUpdate(eventId, {
      $inc: { availableSeats: -2 },
    });

    const response = await request(app)
      .patch(`/api/bookings/${booking._id}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.booking.status).toBe("cancelled");

    const event = await Event.findById(eventId);
    expect(event?.availableSeats).toBe(10);
  });

  it("should prevent another user from cancelling the booking", async () => {
    const booking = await Booking.create({
      user: userId,
      event: eventId,
      tickets: 1,
      ticketPriceSnapshot: 500,
      totalPrice: 500,
    });

    const response = await request(app)
      .patch(`/api/bookings/${booking._id}/cancel`)
      .set("Authorization", `Bearer ${anotherUserToken}`);

    expect(response.status).toBe(404);
  });

  it("should prevent cancelling a booking twice", async () => {
    const booking = await Booking.create({
      user: userId,
      event: eventId,
      tickets: 1,
      ticketPriceSnapshot: 500,
      totalPrice: 500,
      status: "cancelled",
    });

    const response = await request(app)
      .patch(`/api/bookings/${booking._id}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(400);
  });

  it("should support POST /api/events/:id/book, GET /api/bookings/me, and POST /api/bookings/:id/cancel", async () => {
    await Event.findByIdAndUpdate(eventId, {
      totalSeats: 25,
      availableSeats: 25,
    });

    const bookRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 15 });

    expect(bookRes.status).toBe(201);
    expect(bookRes.body.booking.tickets).toBe(15);
    expect(bookRes.body.booking.totalPrice).toBe(7500);

    const updatedEvent = await Event.findById(eventId);
    expect(updatedEvent?.availableSeats).toBe(10);

    const myBookingsRes = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(myBookingsRes.status).toBe(200);
    expect(myBookingsRes.body.bookings).toHaveLength(1);

    const bookingId = bookRes.body.booking._id;
    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.booking.status).toBe("cancelled");

    const restoredEvent = await Event.findById(eventId);
    expect(restoredEvent?.availableSeats).toBe(25);
  });
});
