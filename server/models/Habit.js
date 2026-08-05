const mongoose = require("mongoose");

const habitSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Habit title is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    targetPerWeek: {
      type: Number,
      default: 3,
      min: 1,
      max: 7,
    },
  },
  { timestamps: true }
);

// Prevent duplicate title + category for the same user
habitSchema.index({ userId: 1, title: 1, category: 1 }, { unique: true });

// Transform _id → id when converting to JSON (matches frontend expectation)
habitSchema.set("toJSON", {
  virtuals: true,
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("Habit", habitSchema);
