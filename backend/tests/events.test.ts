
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
});
