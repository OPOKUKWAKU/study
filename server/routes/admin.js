const express = require("express");
const auth = require("../middleware/auth");
const adminAuth = require("../middleware/adminAuth");
const User = require("../models/User");
const Habit = require("../models/Habit");
const Session = require("../models/Session");

const router = express.Router();

// All routes here require authentication AND the admin role
router.use(auth, adminAuth);

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

// GET /api/admin/stats — platform-wide overview numbers
router.get("/stats", async (_req, res) => {
  try {
    const [userCount, habitCount, sessionCount, sessions] = await Promise.all([
      User.countDocuments(),
      Habit.countDocuments(),
      Session.countDocuments(),
      Session.find({}, "durationMinutes date userId"),
    ]);

    const totalMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
    const today = todayStr();
    const activeToday = new Set(
      sessions.filter((s) => s.date === today).map((s) => String(s.userId))
    ).size;

    res.json({
      userCount,
      habitCount,
      sessionCount,
      totalHours: +(totalMinutes / 60).toFixed(1),
      activeToday,
    });
  } catch (err) {
    console.error("Admin stats error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// GET /api/admin/users — list every user with their habit/session counts
router.get("/users", async (_req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });

    const [habitCounts, sessionAggregates] = await Promise.all([
      Habit.aggregate([{ $group: { _id: "$userId", count: { $sum: 1 } } }]),
      Session.aggregate([
        {
          $group: {
            _id: "$userId",
            count: { $sum: 1 },
            minutes: { $sum: "$durationMinutes" },
          },
        },
      ]),
    ]);

    const habitMap = new Map(habitCounts.map((h) => [String(h._id), h.count]));
    const sessionMap = new Map(
      sessionAggregates.map((s) => [String(s._id), { count: s.count, minutes: s.minutes }])
    );

    const result = users.map((u) => {
      const profile = u.toProfile();
      const sessionInfo = sessionMap.get(String(u._id)) || { count: 0, minutes: 0 };
      return {
        ...profile,
        habitCount: habitMap.get(String(u._id)) || 0,
        sessionCount: sessionInfo.count,
        totalHours: +(sessionInfo.minutes / 60).toFixed(1),
        createdAt: u.createdAt,
      };
    });

    res.json(result);
  } catch (err) {
    console.error("Admin list users error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// PATCH /api/admin/users/:id/role — promote or demote a user
router.patch("/users/:id/role", async (req, res) => {
  try {
    const { role } = req.body;
    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({ error: 'Role must be "user" or "admin".' });
    }

    // Prevent an admin from demoting themselves and getting locked out
    if (String(req.params.id) === String(req.userId) && role !== "admin") {
      return res.status(400).json({ error: "You cannot remove your own admin access." });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    user.role = role;
    await user.save();

    res.json(user.toProfile());
  } catch (err) {
    console.error("Admin update role error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /api/admin/users/:id — remove a user and cascade-delete their data
router.delete("/users/:id", async (req, res) => {
  try {
    if (String(req.params.id) === String(req.userId)) {
      return res.status(400).json({ error: "You cannot delete your own account here." });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    await Promise.all([
      Habit.deleteMany({ userId: req.params.id }),
      Session.deleteMany({ userId: req.params.id }),
    ]);

    res.status(204).end();
  } catch (err) {
    console.error("Admin delete user error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
