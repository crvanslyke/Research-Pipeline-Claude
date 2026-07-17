import { createClerkClient, verifyToken } from '@clerk/express';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { db } from './db.js';
import { users } from '../../shared/schema.js';

const secretKey = process.env.CLERK_SECRET_KEY;

if (!secretKey) {
  console.error("Warning: CLERK_SECRET_KEY is not set");
}

const clerkClient = createClerkClient({ secretKey: secretKey || "" });

export async function getUserIdFromRequest(req: VercelRequest): Promise<string | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7);
  
  try {
    const payload = await verifyToken(token, {
      secretKey: secretKey!,
    });
    return payload.sub;
  } catch (error) {
    console.error("Token verification failed:", error);
    return null;
  }
}

function setCorsHeaders(res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization');
}

export function withAuth(
  handler: (req: VercelRequest, res: VercelResponse, userId: string) => Promise<VercelResponse | void | undefined>
) {
  return async (req: VercelRequest, res: VercelResponse) => {
    setCorsHeaders(res);
    
    if (req.method === 'OPTIONS') {
      return res.status(200).end();
    }
    
    const userId = await getUserIdFromRequest(req);
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    return handler(req, res, userId);
  };
}

export async function upsertClerkUser(userId: string) {
  try {
    const clerkUser = await clerkClient.users.getUser(userId);
    
    await db
      .insert(users)
      .values({
        id: userId,
        email: clerkUser.emailAddresses?.[0]?.emailAddress || null,
        firstName: clerkUser.firstName || null,
        lastName: clerkUser.lastName || null,
        profileImageUrl: clerkUser.imageUrl || null,
      })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          email: clerkUser.emailAddresses?.[0]?.emailAddress || null,
          firstName: clerkUser.firstName || null,
          lastName: clerkUser.lastName || null,
          profileImageUrl: clerkUser.imageUrl || null,
          updatedAt: new Date(),
        },
      });
  } catch (error) {
    console.error("Error fetching/upserting Clerk user:", error);
    await db
      .insert(users)
      .values({
        id: userId,
        email: null,
        firstName: null,
        lastName: null,
        profileImageUrl: null,
      })
      .onConflictDoNothing();
  }
}
