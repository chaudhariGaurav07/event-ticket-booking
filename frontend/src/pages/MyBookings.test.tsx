
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MyBookings from "./MyBookings";
import api from "../services/api";

vi.mock("../services/api", () => ({
  default: {
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

const mockBooking = {
  _id: "booking123",
  event: {
    _id: "event123",
    title: "Tech Conference",
    eventCode: "TECH2027",
    date: "2027-12-20T10:00:00.000Z",
    venue: "Pune",
  },
  tickets: 2,
  ticketPriceSnapshot: 500,
  totalPrice: 1000,
  bookedAt: "2026-12-12T10:00:00.000Z",
  status: "confirmed" as const,
};

describe("MyBookings", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should display the user's bookings", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: { bookings: [mockBooking] },
    });

    render(
      <MemoryRouter>
        <MyBookings />
      </MemoryRouter>
    );

    expect(
      await screen.findByText("Tech Conference")
    ).toBeInTheDocument();

    expect(screen.getByText("2 tickets")).toBeInTheDocument();
    expect(screen.getByText("Total: ₹1000")).toBeInTheDocument();
  });

  it("should show an empty state when there are no bookings", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: { bookings: [] },
    });

    render(
      <MemoryRouter>
        <MyBookings />
      </MemoryRouter>
    );

    expect(
      await screen.findByText("No bookings yet")
    ).toBeInTheDocument();
  });

  it("should show an error when bookings cannot load", async () => {
    vi.mocked(api.get).mockRejectedValue(new Error("Network error"));

    render(
      <MemoryRouter>
        <MyBookings />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("Unable to load your bookings.");
  });
});
