"use client";
import { Box } from "@mui/material";

const colors = { Urgent: "#f44336", High: "#ff9800", Normal: "#4caf50" };

export default function PriorityDot({ priority }) {
  return (
    <Box
      component="span"
      sx={{
        display: "inline-block",
        width: 10,
        height: 10,
        borderRadius: "50%",
        bgcolor: colors[priority] || "#9e9e9e",
        mr: 0.5,
      }}
    />
  );
}
