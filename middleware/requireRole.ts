import { NextApiHandler, NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '../server/supabaseAdmin';

export function requireRole(requiredRole: 'developer' | 'admin') {
  return (handler: NextApiHandler) => async (req: NextApiRequest, res: NextApiResponse) => {
    try {
      const token = req.headers.authorization?.replace(/^Bearer\s+/, '');

      if (!token) {
        return res.status(401).json({ error: 'Missing authentication token' });
      }

      // Verify Supabase JWT
      const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);

      if (authError || !user) {
        return res.status(401).json({ error: 'Invalid authentication token' });
      }

      // Check user role in 'users' table
      const { data: userData, error: dbError } = await supabaseAdmin
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single();

      if (dbError || !userData) {
        return res.status(403).json({ error: 'User role not found' });
      }

      if (userData.role !== requiredRole) {
        return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
      }

      return handler(req, res);
    } catch (error) {
      console.error('Middleware error:', error);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  };
}
