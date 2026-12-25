
const validateOrigin = (req, res, next) => {
    const allowedOrigin = process.env.CLIENT_ORIGIN;
    const requestOrigin = req.headers.origin;

    if (!allowedOrigin || requestOrigin !== allowedOrigin) {
        return res.status(403).json({
            success: false,
            message: "Forbidden: Invalid request origin."
        });
    }

    next();
};

module.exports = validateOrigin;
