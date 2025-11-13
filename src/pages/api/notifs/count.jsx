
// /pages/api/notifs/count.js
import { contarNoLeidas } from '@/services/notifService';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { userId } = req.query;
  const result = await contarNoLeidas(userId);
  
  return res.status(200).json({ count: result.count });
}