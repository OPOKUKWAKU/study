const express = require("express");
const auth = require("../middleware/auth");
const Session = require("../models/Session");
const Habit = require("../models/Habit");

const router = express.Router();

// All routes here require authentication
router.use(auth);

// GET /api/sessions — list sessions for the authenticated user
//   Optional query filters: ?habitId=...  &date=YYYY-MM-DD  &from=...&to=...
router.get("/", async (req, res) => {
  try {
    const filter = { userId: req.userId };

    // Filter by specific habit
    if (req.query.habitId) {
      filter.habitId = req.query.habitId;
    }

    // Filter by exact date
    if (req.query.date) {
      filter.date = req.query.date;
    }

    // Filter by date range
    if (req.query.from || req.query.to) {
      filter.date = filter.date || {};
      if (req.query.from) filter.date.$gte = req.query.from;
      if (req.query.to) filter.date.$lte = req.query.to;
    }

    const sessions = await Session.find(filter).sort({ date: -1, createdAt: -1 });
    res.json(sessions);
  } catch (err) {
    console.error("List sessions error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/sessions — log a new study session
router.post("/", async (req, res) => {
  try {
    const { habitId, durationMinutes, date, notes } = req.body;

    // Validate required fields
    if (!habitId) {
      return res.status(400).json({ error: "habitId is required." });
    }
    if (!durationMinutes || Number(durationMinutes) <= 0) {
      return res.status(400).json({ error: "Duration must be a positive number." });
    }
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: "Date must be in YYYY-MM-DD format." });
    }

    // Verify the habit belongs to the authenticated user
    const habit = await Habit.findOne({ _id: habitId, userId: req.userId });
    if (!habit) {
      return res.status(404).json({ error: "Habit not found" });
    }

    const session = await Session.create({
      habitId,
      userId: req.userId,
      durationMinutes: Number(durationMinutes),
      date,
      notes: notes || "",
    });

    res.status(201).json(session);
  } catch (err) {
    console.error("Create session error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// PUT /api/sessions/:id — update a session
router.put("/:id", async (req, res) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, userId: req.userId });
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    const { durationMinutes, date, notes } = req.body;

    if (durationMinutes !== undefined) {
      if (Number(durationMinutes) <= 0) {
        return res.status(400).json({ error: "Duration must be a positive number." });
      }
      session.durationMinutes = Number(durationMinutes);
    }
    if (date !== undefined) session.date = date;
    if (notes !== undefined) session.notes = notes;

    await session.save();
    res.json(session);
  } catch (err) {
    console.error("Update session error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /api/sessions/:id — delete a session
router.delete("/:id", async (req, res) => {
  try {
    const session = await Session.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }
    res.status(204).end();
  } catch (err) {
    console.error("Delete session error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
