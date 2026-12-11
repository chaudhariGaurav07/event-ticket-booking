import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User";

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

interface LoginInput {
  email: string;
  password: string;
}

export const registerUser = async (data: RegisterInput) => {
  const email =data.email.toLowerCase().trim();

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }

  const hashedPassword=await bcrypt.hash(data.password, 12);

  try {
    const user = await User.create({
      name: data.name,
      email,
      password: hashedPassword,
      role: "user"
    });

    return {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };
  } catch (error: any) {
    if (error.code === 11000) {
      throw new Error("EMAIL_ALREADY_EXISTS");
    }

    throw error;
  }
};

export const loginUser = async (data: LoginInput) => {
  const email = data.email.toLowerCase().trim();

  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const isPasswordValid = await bcrypt.compare(
    data.password,
    user.password
  );

  if (!isPasswordValid) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error("JWT_SECRET_MISSING");
  }

  const token = jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role
    },
    jwtSecret,
    {
      expiresIn:"1d"
    }
  );

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
};