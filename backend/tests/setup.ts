import { beforeAll, afterAll, jest } from "@jest/globals";
import dotenv from "dotenv";
import mongoose from "mongoose";
jest.setTimeout(30000);

dotenv.config();

beforeAll(async () => {
  const testUri = process.env.MONGODB_TEST_URI;

  if (!testUri) {
    throw new Error("MONGODB_TEST_URI is missing");
  }

  await mongoose.connect(testUri);
}, 30000);

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
}, 30000);
