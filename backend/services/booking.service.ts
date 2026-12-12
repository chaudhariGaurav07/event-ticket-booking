
import mongoose from "mongoose";
import Booking from "../models/Booking";
import Event from "../models/Event";

export const createBooking = async (
  userId: string,
  eventId: string,
  tickets: number
) => {
  const session = await mongoose.startSession();

  let createdBooking: InstanceType<typeof Booking> | null = null;

  try {
    await session.withTransaction(async () => {
      //atomically reserve seats only if enough seats remain
      // and the event has not started
      const event = await Event.findOneAndUpdate(
        {
          _id: eventId,
          date: { $gt: new Date() },
          availableSeats: { $gte: tickets },
        },
        {
          $inc: { availableSeats: -tickets },
        },
        {
          new: true,
          session,
        }
      );

      if (!event) {
        const existingEvent = await Event.findById(eventId).session(
          session
        );

        if (!existingEvent) {
          throw new Error("EVENT_NOT_FOUND");
        }

        if (existingEvent.date <= new Date()) {
          throw new Error("EVENT_ALREADY_STARTED");
        }

        throw new Error("INSUFFICIENT_SEATS");
      }
 
      //save the ticket price at the time of booking.
      const bookings = await Booking.create(
        [
          {
            user: userId,
            event: event._id,
            tickets,
            ticketPriceSnapshot: event.ticketPrice,
            totalPrice: event.ticketPrice * tickets,
            status: "confirmed",
          },
        ],
        { session }
      );

      createdBooking = bookings[0];
    });

    return createdBooking;
  } finally {
    await session.endSession();
  }
};

export const getMyBookings = async (userId: string) => {
  return Booking.find({ user: userId })
    .populate("event", "title eventCode date venue")
    .sort({ bookedAt: -1 });
};

export const cancelBooking = async (
  bookingId: string,
  userId: string
) => {
  const session = await mongoose.startSession();

  let cancelledBooking: InstanceType<typeof Booking> | null = null;

  try {
    await session.withTransaction(async () => {
      //find only a confirmed booking owned by this user
      const booking = await Booking.findOne({
        _id: bookingId,
        user: userId,
        status: "confirmed",
      }).session(session);

      if (!booking) {
        const existingBooking = await Booking.findOne({
          _id: bookingId,
          user: userId,
        }).session(session);

        if (!existingBooking) {
          throw new Error("BOOKING_NOT_FOUND");
        }

        throw new Error("BOOKING_ALREADY_CANCELLED");
      }

      //restore seats only if the event has not started
      const event = await Event.findOneAndUpdate(
        {
          _id: booking.event,
          date: { $gt: new Date() },
        },
        {
          $inc: { availableSeats: booking.tickets },
        },
        {
          new: true,
          session,
        }
      );

      if (!event) {
        throw new Error("EVENT_ALREADY_STARTED_OR_NOT_FOUND");
      }

      booking.status = "cancelled";
      await booking.save({ session });

      cancelledBooking = booking;
    });

    return cancelledBooking;
  } finally {
    await session.endSession();
  }
};
