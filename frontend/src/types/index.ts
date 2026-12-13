export interface User{
  _id:string;
  name:string;
  email: string;
  role: "user" | "admin";
}

export interface Event{
  _id:string;
  title: string;
  eventCode: string;
  description: string;
  category?: string;
  date: string;
  venue:string;
  totalSeats: number;
  availableSeats: number;
  ticketPrice: number;
}

export interface Booking{
  _id: string;
  event: Event;
  tickets:number;
  ticketPriceSnapshot: number;
  totalPrice: number;
  bookedAt: string;
  status: "confirmed" | "cancelled";
}