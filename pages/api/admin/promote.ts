import { NextApiResponse } from 'next';
import { supabaseAdmin } from '../../../server/supabaseAdmin';
import { requireVerified, AuthenticatedRequest } from '../../../middleware/requireVerified';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  // Check if current user is an admin
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin privileges required' });
  }

  const { user_id } = req.body;
  if (!user_id) {
    return res.status(400).json({ message: 'User ID is required' });
  }

  const { error } = await supabaseAdmin
    .from('users')
    .upsert({ id: user_id, role: 'developer' });

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  return res.status(200).json({ message: 'User promoted to developer' });
}

export default requireVerified(handler);
