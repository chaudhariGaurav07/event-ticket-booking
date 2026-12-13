
import Event from "../models/Event";
import { IEvent } from "../models/Event";

const escapeRegex = (value: string) =>
  value.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export interface EventSearchFilters {
  name?: string;
  search?: string;
  venue?: string;
  category?: string;
  startDate?: Date;
  endDate?: Date;
  minPrice?: number;
  maxPrice?: number;
  includePast?: boolean;
}

export const createEvent = async (data: {
  title: string;
  eventCode: string;
  description: string;
  category?: string;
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

export const getAllEvents = async (search?: string, includePast = false) => {
  const filter: Record<string, unknown> = {};

  if (!includePast) {
    filter.date = { $gt: new Date() };
  }

  if (search?.trim()) {
    const safeSearch = escapeRegex(search);

    filter.$or = [
      { title: { $regex: safeSearch, $options: "i" } },
      { description: { $regex: safeSearch, $options: "i" } },
      { venue: { $regex: safeSearch, $options: "i" } },
      { eventCode: { $regex: safeSearch, $options: "i" } },
      { category: { $regex: safeSearch, $options: "i" } },
    ];
  }

  return Event.find(filter).sort({ date: 1 });
};

export const searchEvents = async (filters: EventSearchFilters) => {
  const query: Record<string, unknown> = {};
  const dateFilter: Record<string, Date> = {};

  if (!filters.includePast) {
    dateFilter.$gt = new Date();
  }
  if (filters.startDate) {
    dateFilter.$gte = filters.startDate;
  }
  if (filters.endDate) {
    dateFilter.$lte = filters.endDate;
  }
  if (Object.keys(dateFilter).length > 0) {
    query.date = dateFilter;
  }

  const textQuery = (filters.name || filters.search)?.trim();
  if (textQuery) {
    const safeText = escapeRegex(textQuery);
    query.$or = [
      { title: { $regex: safeText, $options: "i" } },
      { description: { $regex: safeText, $options: "i" } },
      { eventCode: { $regex: safeText, $options: "i" } },
      ...(filters.search ? [{ venue: { $regex: safeText, $options: "i" } }] : []),
    ];
  }

  if (filters.venue?.trim()) {
    query.venue = { $regex: escapeRegex(filters.venue), $options: "i" };
  }

  if (filters.category?.trim()) {
    query.category = {
      $regex: `^${escapeRegex(filters.category)}$`,
      $options: "i",
    };
  }

  const priceFilter: Record<string, number> = {};
  if (filters.minPrice !== undefined) {
    priceFilter.$gte = filters.minPrice;
  }
  if (filters.maxPrice !== undefined) {
    priceFilter.$lte = filters.maxPrice;
  }
  if (Object.keys(priceFilter).length > 0) {
    query.ticketPrice = priceFilter;
  }

  return Event.find(query).sort({ date: 1 });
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
  if (data.category !== undefined) event.category = data.category;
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

export const addSeatsToEvent = async (id: string, seats: number) => {
  return Event.findByIdAndUpdate(
    id,
    { $inc: { totalSeats: seats, availableSeats: seats } },
    { returnDocument: "after" }
  );
};

export const deleteEvent= async(id: string) => {
  return Event.findByIdAndDelete(id);
};
