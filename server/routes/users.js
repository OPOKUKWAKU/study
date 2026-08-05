const express = require("express");
const auth = require("../middleware/auth");
const User = require("../models/User");

const router = express.Router();

// All routes here require authentication
router.use(auth);

// GET /api/users/me — return the authenticated user's profile
router.get("/me", async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user.toProfile());
  } catch (err) {
    console.error("Get profile error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// PATCH /api/users/me — update user settings (currently only weeklyGoalHours)
router.patch("/me", async (req, res) => {
  try {
    const { weeklyGoalHours } = req.body;

    if (weeklyGoalHours !== undefined) {
      const value = Number(weeklyGoalHours);
      if (!value || value <= 0) {
        return res.status(400).json({ error: "Weekly goal must be a positive number." });
      }
    }

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    if (weeklyGoalHours !== undefined) {
      user.weeklyGoalHours = Number(weeklyGoalHours);
    }

    await user.save();
    res.json(user.toProfile());
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
