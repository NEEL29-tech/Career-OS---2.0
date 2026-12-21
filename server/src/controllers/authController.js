
const User = require("../models/User");
const RefreshToken = require("../models/RefreshToken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const {
    generateAccessToken,
    generateRefreshToken,
    hashRefreshToken
} = require("../utils/tokenUtils");

const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/v1/auth"
};

const REFRESH_TOKEN_DURATION = 7 * 24 * 60 * 60 * 1000;

// REGISTER STUDENT
const registerStudent = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide name, email and password."
            });
        }

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            password.length < 8
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid details. Password must be at least 8 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "student"
        });

        return res.status(201).json({
            success: true,
            message: "Student registered successfully!",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered."
            });
        }

        console.error("Registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

// LOGIN
const loginStudent = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive."
            });
        }

        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken();
        const tokenHash = hashRefreshToken(refreshToken);
        const familyId = crypto.randomUUID();

        // Store only the hash of the refresh token.
        await RefreshToken.create({
            user: user._id,
            familyId,
            tokenHash,
            expiresAt: new Date(Date.now() + REFRESH_TOKEN_DURATION)
        });

        res.cookie("refreshToken", refreshToken, {
            ...COOKIE_OPTIONS,
            maxAge: REFRESH_TOKEN_DURATION
        });

        return res.status(200).json({
            success: true,
            message: `${user.role.charAt(0).toUpperCase() + user.role.slice(1)} login successful!`,
            accessToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

// REFRESH ACCESS TOKEN
const refreshAccessToken = async (req, res) => {
    try {
        const token = req.cookies?.refreshToken;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Refresh token not provided."
            });
        }

        const tokenHash = hashRefreshToken(token);

        const storedToken = await RefreshToken.findOne({
            tokenHash
        });

        if (!storedToken) {
            res.clearCookie("refreshToken", COOKIE_OPTIONS);

            return res.status(401).json({
                success: false,
                message: "Invalid refresh token."
            });
        }

        if (storedToken.revokedAt) {
            await RefreshToken.updateMany(
                {
                    familyId: storedToken.familyId,
                    revokedAt: null
                },
                {
                    $set: { revokedAt: new Date() }
                }
            );

            res.clearCookie("refreshToken", COOKIE_OPTIONS);

            return res.status(401).json({
                success: false,
                message: "Refresh token reuse detected. Please log in again."
            });
        }

        if (storedToken.expiresAt <= new Date()) {
            res.clearCookie("refreshToken", COOKIE_OPTIONS);

            return res.status(401).json({
                success: false,
                message: "Refresh token expired. Please log in again."
            });
        }

        const user = await User.findById(storedToken.user);

        if (!user || !user.isActive) {
            await RefreshToken.updateMany(
                {
                    familyId: storedToken.familyId,
                    revokedAt: null
                },
                {
                    $set: { revokedAt: new Date() }
                }
            );

            res.clearCookie("refreshToken", COOKIE_OPTIONS);

            return res.status(401).json({
                success: false,
                message: "User not found or account inactive."
            });
        }

        const newRefreshToken = generateRefreshToken();
        const newTokenHash = hashRefreshToken(newRefreshToken);
        const now = new Date();

        // Only one request can successfully rotate this token.
        const revokedToken = await RefreshToken.findOneAndUpdate(
            {
                _id: storedToken._id,
                revokedAt: null,
                expiresAt: { $gt: now }
            },
            {
                $set: {
                    revokedAt: now,
                    replacedByTokenHash: newTokenHash
                }
            },
            { new: true }
        );

        if (!revokedToken) {
            return res.status(401).json({
                success: false,
                message: "Refresh token already used. Please log in again."
            });
        }

        await RefreshToken.create({
            user: user._id,
            familyId: storedToken.familyId,
            tokenHash: newTokenHash,
            expiresAt: new Date(Date.now() + REFRESH_TOKEN_DURATION)
        });

        const accessToken = generateAccessToken(user);

        res.cookie("refreshToken", newRefreshToken, {
            ...COOKIE_OPTIONS,
            maxAge: REFRESH_TOKEN_DURATION
        });

        return res.status(200).json({
            success: true,
            message: "Access token refreshed successfully.",
            accessToken
        });

    } catch (error) {
        console.error("Refresh token error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

// LOGOUT
const logout = async (req, res) => {
    try {
        const token = req.cookies?.refreshToken;

        if (token) {
            const tokenHash = hashRefreshToken(token);

            const storedToken = await RefreshToken.findOne({
                tokenHash
            });

            if (storedToken && !storedToken.revokedAt) {
                await RefreshToken.updateMany(
                    {
                        familyId: storedToken.familyId,
                        revokedAt: null
                    },
                    {
                        $set: { revokedAt: new Date() }
                    }
                );
            }
        }

        res.clearCookie("refreshToken", COOKIE_OPTIONS);

        return res.status(200).json({
            success: true,
            message: "Logged out successfully."
        });

    } catch (error) {
        console.error("Logout error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

// GET CURRENT USER
const getMe = async (req, res) => {
    try {
        return res.status(200).json({
            success: true,
            message: "User profile fetched successfully!",
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                role: req.user.role
            }
        });

    } catch (error) {
        console.error("Get profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

module.exports = {
    registerStudent,
    loginStudent,
    refreshAccessToken,
    logout,
    getMe
};
