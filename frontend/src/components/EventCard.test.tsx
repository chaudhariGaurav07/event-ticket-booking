import { describe, it, expect, vi } from "vitest";
import { render } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import userEvent from "@testing-library/user-event";
import EventCard from "./EventCard";
import type { Event } from "../types";
    
const mockEvent: Event = {
  _id: "event123",
  title: "Tech Conference",
  eventCode: "TECH2027",
  description: "A technology conference",
  category: "conference",
  date: "2027-12-20T10:00:00.000Z",
  venue: "Pune",
  totalSeats: 100,
  availableSeats: 50,
  ticketPrice: 500,
};

describe("EventCard", () => {
  it("renders the event details", () => {
    const { getByText } = render(
      <EventCard event={mockEvent} onBook={vi.fn()} />
    );

    expect(getByText("Tech Conference")).toBeInTheDocument();
    expect(getByText("TECH2027")).toBeInTheDocument();
    expect(getByText("conference")).toBeInTheDocument();
    expect(getByText("₹500")).toBeInTheDocument();
    expect(getByText("50 seats available")).toBeInTheDocument();
  });

  it("calls onBook when the user clicks Book tickets", async () => {
    const user = userEvent.setup();
    const onBook = vi.fn();

    const { getByRole } = render(
      <EventCard event={mockEvent} onBook={onBook} />
    );

    await user.click(getByRole("button", { name: "Book tickets" }));

    expect(onBook).toHaveBeenCalledTimes(1);
    expect(onBook).toHaveBeenCalledWith(mockEvent);
  });

  it("disables booking when no seats are available", () => {
    const { getByRole } = render(
      <EventCard
        event={{ ...mockEvent, availableSeats: 0 }}
        onBook={vi.fn()}
      />
    );

    expect(getByRole("button", { name: "Sold out" })).toBeDisabled();
  });

  it("disables booking when event has already started", () => {
    const { getByRole } = render(
      <EventCard
        event={{ ...mockEvent, date: "2020-01-01T10:00:00.000Z" }}
        onBook={vi.fn()}
      />
    );

    expect(getByRole("button", { name: "Event ended" })).toBeDisabled();
  });
});
