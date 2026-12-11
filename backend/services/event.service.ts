
import Event from "../models/Event";
import { IEvent } from "../models/Event";

export const createEvent = async (data: {
  title: string;
  eventCode: string;
  description: string;
  date: Date;
  venue: string;
  totalSeats: number;
  ticketPrice: number;
}) => {
  try {
    return await Event.create({
      ...data,
      availableSeats: data.totalSeats,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      throw new Error("EVENT_CODE_EXISTS");
    }
    throw error;
  }
};

export const getAllEvents = async (search?: string) => {
  const filter: Record<string, unknown> = {};

  if (search?.trim()) {
    const safeSearch = search.trim().replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    filter.$or = [
      { title: { $regex: safeSearch, $options: "i" } },
      { description: { $regex: safeSearch, $options: "i" } },
      { venue: { $regex: safeSearch, $options: "i" } },
      { eventCode: { $regex: safeSearch, $options: "i" } },
    ];
  }

  return Event.find(filter).sort({ date: 1 });
};

export const getEventById = async (id: string) => {
  return Event.findById(id);
};

export const updateEvent = async (
  id: string,
  data: Partial<IEvent>
) => {
  const event = await Event.findById(id);

  if(!event){
    return null;
  }

  //calculate how many seats are already booked
  const bookedSeats = event.totalSeats - event.availableSeats;

  if(data.totalSeats !== undefined) {
    if(data.totalSeats < bookedSeats) {
      throw new Error("TOTAL_SEATS_BELOW_BOOKED");
    }

    event.totalSeats =data.totalSeats;
    event.availableSeats = data.totalSeats - bookedSeats;
  }

  if (data.title !== undefined) event.title = data.title;
  if (data.eventCode!== undefined) event.eventCode = data.eventCode;
  if (data.description !== undefined) {
    event.description =data.description;
  }
  if (data.date !==undefined) event.date = data.date;
  if (data.venue!== undefined) event.venue = data.venue;
  if (data.ticketPrice !== undefined) {
    event.ticketPrice = data.ticketPrice;
  }

  try {
    return await event.save();
  } catch (error: any) {
    if (error.code ===11000) {
      throw new Error("EVENT_CODE_EXISTS");
    }
    throw error;
  }
};

export const deleteEvent= async(id: string) => {
  return Event.findByIdAndDelete(id);
};
