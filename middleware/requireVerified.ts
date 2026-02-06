import { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '../server/supabaseAdmin';

export type AuthenticatedRequest = NextApiRequest & {
  user: {
    id: string;
    email?: string;
    role?: string;
  };
};

export function requireVerified(handler: (req: AuthenticatedRequest, res: NextApiResponse) => Promise<void>) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const token = authHeader.split(' ')[1];
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    if (!user.email_confirmed_at) {
      return res.status(403).json({ message: 'Email not verified' });
    }

    // Fetch user role from public.users table if needed
    const { data: userData } = await supabaseAdmin
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    (req as AuthenticatedRequest).user = {
      id: user.id,
      email: user.email,
      role: userData?.role || 'user',
    };

    return handler(req as AuthenticatedRequest, res);
  };
}
