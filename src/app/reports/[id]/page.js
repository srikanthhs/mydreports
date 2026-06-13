"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { getReport, updateReportStatus, addComment, STATUS, ROLES } from "@/lib/firestore";
import Sidebar from "@/components/Sidebar";
import StatusChip from "@/components/StatusChip";
import PriorityDot from "@/components/PriorityDot";
import {
  Box, Card, CardContent, Typography, Button, Chip, Divider,
  TextField, MenuItem, Select, FormControl, InputLabel, Stack,
  Avatar, Alert, CircularProgress, Paper,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SendIcon from "@mui/icons-material/Send";

function timeAgo(ts) {
  if (!ts) return "";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  const diff = Date.now() - d.getTime();
  const days = Math.floor(diff / 86400000);
  if (days > 0) return `${days}d ago`;
  const hrs = Math.floor(diff / 3600000);
  if (hrs > 0) return `${hrs}h ago`;
  return "Just now";
}

export default function ReportDetailPage() {
  const { id } = useParams();
  const { user, profile } = useAuth();
  const router = useRouter();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");

  const isCollector = profile?.role === ROLES.COLLECTOR;

  useEffect(() => {
    getReport(id).then((r) => { setReport(r); setNewStatus(r?.status || ""); setLoading(false); });
  }, [id]);

  const handleUpdate = async () => {
    setSaving(true);
    try {
      if (newStatus !== report.status) await updateReportStatus(id, newStatus, comment, user.displayName);
      if (comment) await addComment(id, comment, user.displayName);
      const updated = await getReport(id);
      setReport(updated);
      setComment("");
      setSuccess("Updated successfully.");
      setTimeout(() => setSuccess(""), 3000);
    } catch (e) {
      console.error(e);
    }
    setSaving(false);
  };

  if (loading) return <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}><CircularProgress /></Box>;
  if (!report) return <Box sx={{ p: 3 }}><Typography>Report not found.</Typography></Box>;

  return (
    <Sidebar>
      <Box sx={{ p: { xs: 2, md: 3 }, pt: { xs: 6, md: 3 }, maxWidth: 800, mx: "auto" }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => router.back()} sx={{ mb: 2 }}>Back</Button>

        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        <Card sx={{ borderRadius: 3, mb: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 1, mb: 2 }}>
              <Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                  <PriorityDot priority={report.priority} />
                  <Typography variant="h6">{report.subject}</Typography>
                </Box>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <StatusChip status={report.status} />
                  <Chip label={report.priority} size="small" />
                  <Chip label={report.department} size="small" variant="outlined" />
                  {report.block && <Chip label={report.block} size="small" variant="outlined" />}
                </Stack>
              </Box>
              <Typography variant="caption" color="text.secondary">
                {report.createdAt?.toDate ? report.createdAt.toDate().toLocaleDateString("en-IN") : ""}
              </Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
              <Avatar src={report.photoURL} sx={{ width: 32, height: 32 }} />
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{report.submittedByName}</Typography>
                <Typography variant="caption" color="text.secondary">{report.submittedByRole} · {report.submittedByEmail}</Typography>
              </Box>
            </Box>

            <Typography variant="body1" sx={{ mb: 2, lineHeight: 1.8 }}>{report.description}</Typography>

            {report.actionRequired && (
              <Paper sx={{ p: 2, bgcolor: "#fff3e0", borderRadius: 2, border: "1px solid #ffcc80" }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: "#e65100" }}>ACTION REQUIRED FROM COLLECTOR</Typography>
                <Typography variant="body2" sx={{ mt: 0.5 }}>{report.actionRequired}</Typography>
              </Paper>
            )}

            {report.dueDate && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                Due Date: <strong>{report.dueDate}</strong>
              </Typography>
            )}
          </CardContent>
        </Card>

        {/* Comments Timeline */}
        {report.comments?.length > 0 && (
          <Card sx={{ borderRadius: 3, mb: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Activity</Typography>
              {report.comments.map((c, i) => (
                <Box key={i} sx={{ display: "flex", gap: 1.5, mb: 2 }}>
                  <Avatar sx={{ width: 32, height: 32, bgcolor: "#1a237e", fontSize: 14 }}>{c.author?.[0]}</Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{c.author}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(c.timestamp).toLocaleDateString("en-IN")}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">{c.text}</Typography>
                  </Box>
                </Box>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Action Panel — Collector only */}
        {isCollector && (
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Collector Action</Typography>
              <Stack spacing={2}>
                <FormControl fullWidth>
                  <InputLabel>Update Status</InputLabel>
                  <Select value={newStatus} label="Update Status" onChange={(e) => setNewStatus(e.target.value)}>
                    {Object.values(STATUS).map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                  </Select>
                </FormControl>
                <TextField
                  fullWidth multiline rows={3} label="Add Comment / Follow-up Note"
                  value={comment} onChange={(e) => setComment(e.target.value)}
                  placeholder="Note the action taken, next steps, or follow-up instructions..."
                />
                <Button
                  variant="contained" endIcon={<SendIcon />} onClick={handleUpdate}
                  disabled={saving || (!comment && newStatus === report.status)}
                >
                  {saving ? <CircularProgress size={20} /> : "Update Report"}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        )}

        {/* Officer can add comments too */}
        {!isCollector && (
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Add Update</Typography>
              <Stack spacing={2}>
                <TextField
                  fullWidth multiline rows={3} label="Progress Update"
                  value={comment} onChange={(e) => setComment(e.target.value)}
                  placeholder="Add latest progress or status update..."
                />
                <Button variant="contained" endIcon={<SendIcon />} onClick={handleUpdate} disabled={saving || !comment}>
                  {saving ? <CircularProgress size={20} /> : "Send Update"}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        )}
      </Box>
    </Sidebar>
  );
}
