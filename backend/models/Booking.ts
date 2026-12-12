
import mongoose, { Schema,Document} from "mongoose";

export interface IBooking extends Document {
  user: mongoose.Types.ObjectId;
  event: mongoose.Types.ObjectId;
  tickets: number;
  ticketPriceSnapshot: number;
  totalPrice: number;
  bookedAt: Date;
  status: "confirmed" | "cancelled";
}

const bookingSchema =new Schema<IBooking>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref:"User",
      required: true,
    },
    event: {
      type: Schema.Types.ObjectId,
      ref:"Event",
      required: true,
    },
    tickets:{
      type: Number,
      required: true,
      min: 1,
    },
    ticketPriceSnapshot:{
      type:Number,
      required: true,
      min: 0,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    bookedAt: {
      type: Date,
      default:Date.now,
    },
    status:{
      type: String,
      enum: ["confirmed", "cancelled"],
      default: "confirmed",
    },
  },
  { timestamps: true }
);

export default mongoose.model<IBooking>("Booking", bookingSchema);
