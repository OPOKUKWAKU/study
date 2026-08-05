function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

export const seedHabits = [
  { id: "h1", title: "Practice DSA Problems", category: "Data Structures", targetPerWeek: 5 },
  { id: "h2", title: "Review Journal Entries", category: "Financial Accounting", targetPerWeek: 3 },
  { id: "h3", title: "Read Research Papers", category: "Research Methods", targetPerWeek: 3 },
];

export const seedSessions = [
  { id: "s1", habitId: "h1", durationMinutes: 45, date: daysAgo(0), notes: "Two-pointer problems" },
  { id: "s2", habitId: "h1", durationMinutes: 30, date: daysAgo(1), notes: "" },
  { id: "s3", habitId: "h1", durationMinutes: 60, date: daysAgo(2), notes: "Graph traversal" },
  { id: "s4", habitId: "h2", durationMinutes: 25, date: daysAgo(0), notes: "" },
  { id: "s5", habitId: "h2", durationMinutes: 20, date: daysAgo(3), notes: "" },
  { id: "s6", habitId: "h3", durationMinutes: 40, date: daysAgo(4), notes: "Queuing theory" },
  { id: "s7", habitId: "h1", durationMinutes: 35, date: daysAgo(3), notes: "" },
  { id: "s8", habitId: "h1", durationMinutes: 50, date: daysAgo(4), notes: "" },
];