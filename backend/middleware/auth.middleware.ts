
import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

interface AuthPayload extends JwtPayload {
  userId: string;
  role: "user" | "admin";
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
) => {

  const authHeader =req.headers.authorization;

  if (!authHeader ||!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authentication token is required",
    });
  }

  const token = authHeader.split(" ")[1];
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return res.status(500).json({
      message: "Server authentication configuration error",
    });
  }

  try{
    const decoded = jwt.verify(token, secret) as AuthPayload;

    if(
      !decoded.userId ||
      !["user", "admin"].includes(decoded.role)
    ){
      return res.status(401).json({
        message: "Invalid authentication token",
      });
    }

    req.user ={
      userId: decoded.userId,
      role: decoded.role,
    };

    next();
  } catch {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};
