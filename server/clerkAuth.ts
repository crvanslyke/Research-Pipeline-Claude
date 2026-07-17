import { clerkMiddleware, getAuth, createClerkClient } from "@clerk/express";
import type { Express, RequestHandler } from "express";
import { storage } from "./storage";

const secretKey = process.env.CLERK_SECRET_KEY;

if (!secretKey && process.env.NODE_ENV === "production") {
  throw new Error("CLERK_SECRET_KEY is required in production");
}

if (!secretKey) {
  console.error("Warning: CLERK_SECRET_KEY is not set. Authentication will not work.");
}

const clerkClient = createClerkClient({ secretKey: secretKey || "" });

export function setupClerkAuth(app: Express) {
  app.use(clerkMiddleware({ secretKey }));
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const auth = getAuth(req);
  
  if (!auth.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  (req as any).clerkUserId = auth.userId;
  next();
};

export async function upsertClerkUser(userId: string) {
  try {
    const clerkUser = await clerkClient.users.getUser(userId);
    
    await storage.upsertUser({
      id: userId,
      email: clerkUser.emailAddresses?.[0]?.emailAddress || null,
      firstName: clerkUser.firstName || null,
      lastName: clerkUser.lastName || null,
      profileImageUrl: clerkUser.imageUrl || null,
    });
  } catch (error) {
    console.error("Error fetching Clerk user:", error);
    await storage.upsertUser({
      id: userId,
      email: null,
      firstName: null,
      lastName: null,
      profileImageUrl: null,
    });
  }
}
