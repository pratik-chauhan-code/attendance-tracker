module.exports = (req, res, next) => {
  const user = req.user;
  console.log('Authenticated user:', user);

  if (!user) {
    return res.status(401).json({ message: 'Unauthorized: No user info found' });
  }

  if (user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admins only.' });
  }

  next();
};
