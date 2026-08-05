const express = require("express");
const auth = require("../middleware/auth");
const Habit = require("../models/Habit");
const Session = require("../models/Session");

const router = express.Router();

// All routes here require authentication
router.use(auth);

// GET /api/habits — list all habits for the authenticated user
router.get("/", async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(habits);
  } catch (err) {
    console.error("List habits error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/habits — create a new habit
router.post("/", async (req, res) => {
  try {
    const { title, category, targetPerWeek } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: "Habit title is required." });
    }
    if (!category || !category.trim()) {
      return res.status(400).json({ error: "Category is required." });
    }

    const habit = await Habit.create({
      userId: req.userId,
      title: title.trim(),
      category: category.trim(),
      targetPerWeek: targetPerWeek || 3,
    });

    res.status(201).json(habit);
  } catch (err) {
    // Handle duplicate key error (compound unique index)
    if (err.code === 11000) {
      return res.status(409).json({
        error: `You already have a "${req.body.category}" habit named "${req.body.title.trim()}".`,
      });
    }
    console.error("Create habit error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// PUT /api/habits/:id — update an existing habit
router.put("/:id", async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.userId });
    if (!habit) {
      return res.status(404).json({ error: "Habit not found" });
    }

    const { title, category, targetPerWeek } = req.body;

    if (title !== undefined) habit.title = title.trim();
    if (category !== undefined) habit.category = category.trim();
    if (targetPerWeek !== undefined) habit.targetPerWeek = targetPerWeek;

    await habit.save();
    res.json(habit);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        error: `You already have a "${req.body.category}" habit named "${req.body.title?.trim()}".`,
      });
    }
    console.error("Update habit error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /api/habits/:id — delete a habit and cascade-delete all its sessions
router.delete("/:id", async (req, res) => {
  try {
    const habit = await Habit.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!habit) {
      return res.status(404).json({ error: "Habit not found" });
    }

    // Cascade: remove all sessions that belonged to this habit
    await Session.deleteMany({ habitId: req.params.id });

    res.status(204).end();
  } catch (err) {
    console.error("Delete habit error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
