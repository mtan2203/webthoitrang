// Cấp quyền dựa trên mảng roles truyền vào
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({ 
        success: false, 
        message: 'No role assigned to user' 
      });
    }

    // Role của user là ObjectId ref, nhưng nhờ populate ở protect ta lấy được object.
    // Lấy field name của child doc Role.
    const userRole = req.user.role.name;

    if (!roles.includes(userRole)) {
      return res.status(403).json({ 
        success: false, 
        message: `User role ${userRole} is not authorized to access this route` 
      });
    }
    next();
  };
};

module.exports = { authorize };
