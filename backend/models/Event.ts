
import mongoose, { Schema, Document } from "mongoose";

export interface IEvent extends Document {
  title: string;
  eventCode: string;
  description: string;
  category: string;
  date: Date;
  venue: string;
  totalSeats: number;
  availableSeats: number;
  ticketPrice: number;
}

const eventSchema = new Schema<IEvent>(
  {
    title:{
      type: String,
      required: true,
      trim: true,
    },
    eventCode:{
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      default: "general",
    },
    date: {
      type: Date,
      required: true,
    },
    venue:{
      type:String,
      required: true,
      trim: true,
    },
    totalSeats:{
      type:Number,
      required: true,
      min: 1,
    },
    availableSeats: {
      type: Number,
      required: true,
      min: 0,
    },
    ticketPrice:{
      type: Number,
      required: true,
      min: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model<IEvent>("Event", eventSchema);
