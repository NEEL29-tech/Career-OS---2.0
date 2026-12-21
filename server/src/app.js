
const express = require("express");
const cors = require("cors");
const authRoutes= require("./routes/authRoutes")

const app = express();

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(express.json());
app.use("/api/v1/auth",authRoutes)
// Health check API
app.get("/api/v1/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "CareerOS API is running successfully!"
    });
});

module.exports = app;
