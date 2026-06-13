"use client";
import { Chip } from "@mui/material";

const colors = {
  New: { bg: "#e3f2fd", color: "#1565c0" },
  "In Progress": { bg: "#fff3e0", color: "#e65100" },
  "Pending Action": { bg: "#fce4ec", color: "#c62828" },
  Escalated: { bg: "#f3e5f5", color: "#6a1b9a" },
  Resolved: { bg: "#e8f5e9", color: "#2e7d32" },
};

export default function StatusChip({ status }) {
  const c = colors[status] || { bg: "#eee", color: "#333" };
  return (
    <Chip
      label={status}
      size="small"
      sx={{ bgcolor: c.bg, color: c.color, fontWeight: 600, fontSize: 11 }}
    />
  );
}
