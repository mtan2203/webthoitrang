// Ràng buộc nghiêm ngặt chỉ admin mới được qua
const adminOnly = (req, res, next) => {
  if (!req.user || !req.user.role) {
    return res.status(403).json({ 
      success: false, 
      message: 'Not authorized as an admin' 
    });
  }

  if (req.user.role.name !== 'admin') {
    return res.status(403).json({ 
      success: false, 
      message: 'Access denied. Admin resources only.' 
    });
  }
  
  next();
};

module.exports = { adminOnly };
