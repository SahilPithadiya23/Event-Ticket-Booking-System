// Run after the existing authenticate middleware, which sets req.user.
const authorizeAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Access denied. Admin role required."
        });
    }
    next();
};

module.exports = authorizeAdmin;
