
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../app.js";
import User from "../models/User.js";
import { afterEach, beforeEach, describe, expect, it } from "@jest/globals";

describe("JWT Authentication Middleware", () => {
  let userId: string;

  beforeEach(async () => {
    const user = await User.create({
      name: "Test User",
      email: "middleware@test.com",
      password: "hashedpassword",
      role: "user",
    });

    userId = user._id.toString();
  });

  afterEach(async () => {
    await User.deleteMany({});
  });

  it("should reject requests without a token", async () => {
    const response = await request(app).get("/api/auth/me");

    expect(response.status).toBe(401);
  });

  it("should reject an invalid token", async () => {
    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
  });

  it("should allow requests with a valid token", async () => {
    const token = jwt.sign(
      { userId, role: "user" },
      process.env.JWT_SECRET as string,
      { expiresIn: "1d" }
    );

    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe("middleware@test.com");
  });
});

describe("Admin Authorization Middleware", () => {
  it("should reject a normal user", async () => {
    const userToken = jwt.sign(
      { userId: "507f1f77bcf86cd799439011", role: "user" },
      process.env.JWT_SECRET as string,
      { expiresIn: "1d" }
    );

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        title: "Unauthorized Event",
        eventCode: "UNAUTH01",
        description: "Should not be created",
        date: new Date(Date.now() + 86400000).toISOString(),
        venue: "Mumbai",
        category: "conference",
        totalSeats: 10,
        ticketPrice: 100,
      });

    expect(response.status).toBe(403);
  });
});
