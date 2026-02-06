import { NextApiResponse } from 'next';
import { supabaseAdmin } from '../../../server/supabaseAdmin';
import { requireVerified, AuthenticatedRequest } from '../../../middleware/requireVerified';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  // Double check role if necessary
  if (req.user.role !== 'developer' && req.user.role !== 'admin') {
     return res.status(403).json({ message: 'Developer role required' });
  }

  const { data: projects, error } = await supabaseAdmin
    .from('projects')
    .select('*')
    .eq('owner_id', req.user.id);

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  return res.status(200).json({ projects });
}

export default requireVerified(handler);
