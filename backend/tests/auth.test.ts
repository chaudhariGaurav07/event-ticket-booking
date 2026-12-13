import request from "supertest";
import mongoose from "mongoose";
import app from "../app.js";
import User from "../models/User.js";
import { beforeEach, describe, expect, it } from "@jest/globals";

describe("Authentication API", () => {
  beforeEach(async () => {
    await User.deleteMany({});
  });

  describe("POST /api/auth/register", () => {
    it("should register a new user successfully", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Gaurav",
          email: "gaurav@example.com",
          password: "Password@123"
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.user.email).toBe("gaurav@example.com");
      expect(response.body.user.password).toBeUndefined();
    });

    it("should reject duplicate email addresses", async () => {
      await User.create({
        name: "Gaurav",
        email: "gaurav@example.com",
        password: "Password@123"
      });

      const response = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Another User",
          email: "gaurav@example.com",
          password: "Password@123"
        });

      expect(response.status).toBe(409);
    });

    it("should reject invalid email addresses", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Gaurav",
          email: "invalid-email",
          password: "Password@123"
        });

      expect(response.status).toBe(400);
    });

    it("should reject passwords shorter than 8 characters", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Gaurav",
          email: "gaurav@example.com",
          password: "123"
        });

      expect(response.status).toBe(400);
    });
  });

  describe("POST /api/auth/login", () => {
    it("should login with valid credentials", async () => {
      await request(app)
        .post("/api/auth/register")
        .send({
          name: "Gaurav",
          email: "gaurav@example.com",
          password: "Password@123"
        });

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "gaurav@example.com",
          password: "Password@123"
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.token).toBeDefined();
    });

    it("should reject an incorrect password", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "gaurav@example.com",
          password: "WrongPassword"
        });

      expect(response.status).toBe(401);
    });
  });
});