
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // 1. Get token from Authorization header
  const authHeader = req.headers.authorization;

  //if there is no Authorization header or it doesn't start with "Bearer ", return 401
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "No token provided",
    });
  }

  const token = authHeader.split(" ")[1];//extract the token with space, eg [0] = "Bearer', [1] = "token" and take the token part [1]

  const secret = process.env.JWT_SECRET;

  if (!token || !secret) {
    return res.status(401).json({
      success: false,
      message: "Invalid authentication",
    });
  }

  try {
    // 2. Verify JWT token
    const decoded = jwt.verify(token, secret);

    if (typeof decoded === "string") {
      return res.status(401).json({
        success: false,
        message: "Invalid token payload",
      });
    }

    // 3. Store decoded information
    res.locals.user = {
      id: decoded.id,
      role: decoded.role,
    };

    // 4. Continue to next middleware or controller
    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};
