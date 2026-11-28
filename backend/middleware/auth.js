import jwt from 'jsonwebtoken';
const JWT_SECRET = process.env.JWT_SECRET || 'cyberawareness-secret';

export function requireAdmin(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer '))
    return res.status(401).json({ error: 'Token yoxdur' });
  try {
    req.admin = jwt.verify(auth.split(' ')[1], JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Token etibarsızdır' });
  }
}

export function requireSuperAdmin(req, res, next) {
  requireAdmin(req, res, () => {
    if (req.admin.role !== 'superadmin')
      return res.status(403).json({ error: 'SuperAdmin lazımdır' });
    next();
  });
}

export function requireCompanyAdmin(companyIdParam) {
  return (req, res, next) => {
    requireAdmin(req, res, () => {
      if (req.admin.role === 'superadmin') return next();
      
      const targetCompanyId = typeof companyIdParam === 'function' 
        ? companyIdParam(req) 
        : companyIdParam;
        
      if (req.admin.company_id !== targetCompanyId) {
        return res.status(403).json({ error: 'Bu şirkəti idarə etmək icazəniz yoxdur' });
      }
      next();
    });
  };
}

export function signToken(admin) {
  return jwt.sign(
    {
      id: admin.id,
      email: admin.email,
      role: admin.role,
      full_name: admin.full_name,
      company_id: admin.company_id,
      permissions: admin.permissions ?? null,
    },
    JWT_SECRET,
    { expiresIn: '12h' }
  );
}
