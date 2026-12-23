import jwt from 'jsonwebtoken';

const cookieName = 'saffron_admin';
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
  path: '/',
  maxAge: 8 * 60 * 60 * 1000,
};

export function createAdminToken(admin) {
  return jwt.sign({ sub: String(admin.id), email: admin.email }, process.env.JWT_SECRET, { expiresIn: '8h' });
}

export function setAdminCookie(res, token) {
  res.cookie(cookieName, token, cookieOptions);
}

export function clearAdminCookie(res) {
  res.clearCookie(cookieName, { ...cookieOptions, maxAge: undefined });
}

export function requireAdmin(req, res, next) {
  const token = req.cookies[cookieName];
  if (!token) return res.status(401).json({ error: 'Authentication required.' });
  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch {
    clearAdminCookie(res);
    return res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
  }
}
