
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

// Generate short-lived access token
const generateAccessToken = (user) => {
    return jwt.sign(
        {
            userId: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "15m"
        }
    );
};

// Generate secure random refresh token
const generateRefreshToken = () => {
    return crypto.randomBytes(64).toString("hex");
};

// Hash refresh token using SHA-256
const hashRefreshToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};

module.exports = {
    generateAccessToken,
    generateRefreshToken,
    hashRefreshToken
};
