
import request from "supertest";
import jwt from "jsonwebtoken";
import { afterEach, beforeEach, describe, expect, it } from "@jest/globals";
import app from "../app";
import User from "../models/User";
import Event from "../models/Event";

describe("Event Management API", () => {
  let adminToken:string;
  let userToken: string;

  const futureDate = () =>
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const eventData = () => ({
    title: "Tech Conference",
    eventCode: "TECH2027",
    description: "A technology conference",
    date: futureDate(),
    venue: "Pune",
    category: "conference",
    totalSeats:100,
    ticketPrice: 500,
  });

  beforeEach(async () => {
    const admin = await User.create({
      name: "Admin",
      email: "admin@test.com",
      password:"hashedpassword",
      role: "admin",
    });

    const user= await User.create({
      name: "Normal User",
      email: "user@test.com",
      password: "hashedpassword",
      role: "user",
    });

    adminToken =jwt.sign(
      { userId: admin._id.toString(), role: "admin" },
      process.env.JWT_SECRET as string
    );

    userToken = jwt.sign(
      { userId: user._id.toString(), role: "user" },
      process.env.JWT_SECRET as string
    );
  });

  afterEach(async () => {
    await Event.deleteMany({});
    await User.deleteMany({});
  });

  it("should reject event creation without authentication", async () => {
    const response = await request(app)
      .post("/api/events")
      .send(eventData());

    expect(response.status).toBe(401);
  });

  it("should reject event creation by a normal user", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${userToken}`)
      .send(eventData());

    expect(response.status).toBe(403);
  });

  it("should allow an admin to create an event", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(eventData());

    expect(response.status).toBe(201);
    expect(response.body.event.title).toBe("Tech Conference");
    expect(response.body.event.category).toBe("conference");
    expect(response.body.event.availableSeats).toBe(100);
  });

  it("should reject duplicate event codes", async () => {
    await Event.create({
      ...eventData(),
      availableSeats: 100,
    });

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(eventData());

    expect(response.status).toBe(409);
  });

  it("should reject invalid seat counts", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...eventData(),
        totalSeats: 0,
      });

    expect(response.status).toBe(400);
  });

  it("should allow anyone to view events", async () => {
    await Event.create({
      ...eventData(),
      availableSeats: 100,
    });

    const response = await request(app).get("/api/events");

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
  });

  it("should allow an admin to update an event", async () => {
    const event = await Event.create({
      ...eventData(),
      availableSeats: 100,
    });

    const response = await request(app)
      .patch(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Updated Conference" });

    expect(response.status).toBe(200);
    expect(response.body.event.title).toBe("Updated Conference");
  });

  it("should allow an admin to delete an event", async () => {
    const event = await Event.create({
      ...eventData(),
      availableSeats: 100,
    });

    const response = await request(app)
      .delete(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(await Event.findById(event._id)).toBeNull();
  });

  it("should return only upcoming events on GET /api/events", async () => {
    await Event.create({
      ...eventData(),
      availableSeats: 100,
    });

    await Event.create({
      ...eventData(),
      title: "Past Event",
      eventCode: "PAST2020",
      date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      availableSeats: 50,
    });

    const response = await request(app).get("/api/events");

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].title).toBe("Tech Conference");
  });

  it("should search events by name, venue, category, date range, and price range", async () => {
    const dayMs = 24 * 60 * 60 * 1000;
    const date1 = new Date(Date.now() + 5 * dayMs);
    const date2 = new Date(Date.now() + 15 * dayMs);

    await Event.create({
      title: "Rock Concert",
      eventCode: "ROCK2027",
      description: "Live rock music",
      date: date1,
      venue: "Mumbai Arena",
      category: "concert",
      totalSeats: 200,
      availableSeats: 200,
      ticketPrice: 1200,
    });

    await Event.create({
      title: "AI Summit",
      eventCode: "AISUM2027",
      description: "AI conference",
      date: date2,
      venue: "Bengaluru",
      category: "conference",
      totalSeats: 150,
      availableSeats: 150,
      ticketPrice: 400,
    });

    const byCategory = await request(app)
      .get("/api/events/search")
      .query({ category: "concert", venue: "Mumbai" });

    expect(byCategory.status).toBe(200);
    expect(byCategory.body.events).toHaveLength(1);
    expect(byCategory.body.events[0].eventCode).toBe("ROCK2027");

    const byPriceAndDate = await request(app)
      .get("/api/events/search")
      .query({
        name: "AI",
        minPrice: 300,
        maxPrice: 600,
        startDate: new Date(Date.now() + 10 * dayMs).toISOString(),
        endDate: new Date(Date.now() + 20 * dayMs).toISOString(),
      });

    expect(byPriceAndDate.status).toBe(200);
    expect(byPriceAndDate.body.events).toHaveLength(1);
    expect(byPriceAndDate.body.events[0].eventCode).toBe("AISUM2027");
  });

  it("should allow an admin to update an event via PUT /api/events/:id", async () => {
    const event = await Event.create({
      ...eventData(),
      availableSeats: 100,
    });

    const response = await request(app)
      .put(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Updated via PUT", category: "workshop" });

    expect(response.status).toBe(200);
    expect(response.body.event.title).toBe("Updated via PUT");
    expect(response.body.event.category).toBe("workshop");
  });

  it("should allow an admin to add seats via POST /api/events/:id/add-seats", async () => {
    const event = await Event.create({
      ...eventData(),
      totalSeats: 100,
      availableSeats: 60,
    });

    const response = await request(app)
      .post(`/api/events/${event._id}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(response.status).toBe(200);
    expect(response.body.event.totalSeats).toBe(150);
    expect(response.body.event.availableSeats).toBe(110);
  });

  it("should reject add-seats from non-admin or with invalid seat count", async () => {
    const event = await Event.create({
      ...eventData(),
      availableSeats: 100,
    });

    const userRes = await request(app)
      .post(`/api/events/${event._id}/add-seats`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ seats: 10 });

    expect(userRes.status).toBe(403);

    const invalidRes = await request(app)
      .post(`/api/events/${event._id}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 0 });

    expect(invalidRes.status).toBe(400);
  });
});
