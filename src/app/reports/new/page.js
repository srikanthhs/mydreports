"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { submitReport, DEPARTMENTS, PRIORITY } from "@/lib/firestore";
import Sidebar from "@/components/Sidebar";
import {
  Box, Card, CardContent, Typography, TextField, MenuItem,
  Button, Alert, CircularProgress, Grid, Divider,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";

export default function NewReportPage() {
  const { user, profile } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    subject: "", department: profile?.department || "", block: profile?.block || "",
    priority: "Normal", description: "", actionRequired: "", dueDate: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject || !form.department || !form.description) {
      return setError("Please fill in Subject, Department, and Description.");
    }
    setLoading(true);
    try {
      await submitReport({
        ...form,
        submittedByUid: user.uid,
        submittedByName: user.displayName,
        submittedByEmail: user.email,
        submittedByRole: profile?.role,
        photoURL: user.photoURL,
      });
      router.push("/reports");
    } catch (err) {
      setError("Failed to submit. Please try again.");
      setLoading(false);
    }
  };

  return (
    <Sidebar>
      <Box sx={{ p: { xs: 2, md: 3 }, pt: { xs: 6, md: 3 }, maxWidth: 720, mx: "auto" }}>
        <Typography variant="h5" sx={{ mb: 0.5 }}>Submit Report</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Fill in the details. The Collector will be notified automatically.
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Card sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <form onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField fullWidth required label="Subject / Title" value={form.subject} onChange={set("subject")}
                    placeholder="e.g. Road repair needed at NH-45 junction" />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField select fullWidth required label="Department" value={form.department} onChange={set("department")}>
                    {DEPARTMENTS.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
                  </TextField>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField select fullWidth label="Priority" value={form.priority} onChange={set("priority")}>
                    <MenuItem value="Urgent">🔴 Urgent</MenuItem>
                    <MenuItem value="High">🟠 High</MenuItem>
                    <MenuItem value="Normal">🟢 Normal</MenuItem>
                  </TextField>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Block / Taluk / Area" value={form.block} onChange={set("block")}
                    placeholder="e.g. Hosur Block" />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Due Date (if any)" type="date" value={form.dueDate}
                    onChange={set("dueDate")} InputLabelProps={{ shrink: true }} />
                </Grid>

                <Grid item xs={12}>
                  <TextField fullWidth required multiline rows={4} label="Description" value={form.description}
                    onChange={set("description")} placeholder="Describe the situation, current status, and any challenges faced..." />
                </Grid>

                <Grid item xs={12}>
                  <TextField fullWidth multiline rows={2} label="Action Required from Collector (if any)"
                    value={form.actionRequired} onChange={set("actionRequired")}
                    placeholder="e.g. Approval needed for funds release, intervention with PWD department..." />
                </Grid>
              </Grid>

              <Divider sx={{ my: 3 }} />

              <Box sx={{ display: "flex", gap: 2, justifyContent: "flex-end" }}>
                <Button variant="outlined" onClick={() => router.back()} disabled={loading}>Cancel</Button>
                <Button type="submit" variant="contained" endIcon={<SendIcon />} disabled={loading}>
                  {loading ? <CircularProgress size={20} /> : "Submit Report"}
                </Button>
              </Box>
            </form>
          </CardContent>
        </Card>
      </Box>
    </Sidebar>
  );
}
