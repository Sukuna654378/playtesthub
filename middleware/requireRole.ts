import { NextApiHandler, NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '../server/supabaseAdmin';

export interface AuthenticatedRequest extends NextApiRequest {
  user: {
    id: string;
    email?: string;
    role: string;
  };
}

export function requireRole(requiredRole: string | string[]) {
  return (handler: (req: AuthenticatedRequest, res: NextApiResponse) => Promise<any>) => 
    async (req: NextApiRequest, res: NextApiResponse) => {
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

      const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
      if (!roles.includes(userData.role)) {
        return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
      }

      // Attach user to request
      const authReq = req as AuthenticatedRequest;
      authReq.user = {
        id: user.id,
        email: user.email,
        role: userData.role
      };

      return handler(authReq, res);
    } catch (error) {
      console.error('Middleware error:', error);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  };
}
