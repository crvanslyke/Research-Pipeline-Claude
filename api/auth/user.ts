import type { VercelRequest, VercelResponse } from '@vercel/node';
import { withAuth, upsertClerkUser } from '../_lib/auth.js';
import { getUser } from '../_lib/storage.js';

async function handler(req: VercelRequest, res: VercelResponse, userId: string) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    let user = await getUser(userId);
    if (!user) {
      await upsertClerkUser(userId);
      user = await getUser(userId);
    }
    res.json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ message: "Failed to fetch user" });
  }
}

export default withAuth(handler);
