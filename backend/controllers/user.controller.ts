
import { Request, Response } from "express";
import User from "../models/User";

export const getCurrentUser = async (
  req: Request & { user?: { userId: string } },
  res: Response
) => {
  try {
    const user = await User.findById(req.user?.userId).select(
      "-password"
    );

    if (!user) {
      return res.status(404).json({
        message:"User not found",
      });
    }

    return res.status(200).json({
      user,
    });
  } catch {
    return res.status(500).json({
      message:"Failed to fetch user profile",
    });
  }
};
