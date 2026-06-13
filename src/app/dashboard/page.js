"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { subscribeToReports, STATUS, ROLES } from "@/lib/firestore";
import Sidebar from "@/components/Sidebar";
import StatusChip from "@/components/StatusChip";
import PriorityDot from "@/components/PriorityDot";
import {
  Box, Grid, Card, CardContent, Typography, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Paper,
  LinearProgress, Avatar, Chip, Button, Stack, Divider,
  Alert, CircularProgress, Select, MenuItem, FormControl, InputLabel,
} from "@mui/material";
import AssignmentIcon from "@mui/icons-material/Assignment";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

function StatCard({ icon, label, value, color, sub }) {
  return (
    <Card sx={{ borderRadius: 3, height: "100%" }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>{label}</Typography>
            <Typography variant="h3" sx={{ fontWeight: 700, color }}>{value}</Typography>
            {sub && <Typography variant="caption" color="text.secondary">{sub}</Typography>}
          </Box>
          <Avatar sx={{ bgcolor: `${color}20`, width: 48, height: 48 }}>
            <Box sx={{ color }}>{icon}</Box>
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );
}

function daysAgo(ts) {
  if (!ts) return 0;
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return Math.floor((Date.now() - d.getTime()) / 86400000);
}

export default function DashboardPage() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const [reports, setReports] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [deptFilter, setDeptFilter] = useState("All");

  useEffect(() => {
    if (!loading && (!user || profile?.role !== ROLES.COLLECTOR)) {
      router.replace(user ? "/reports" : "/login");
    }
  }, [user, profile, loading]);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeToReports((data) => {
      setReports(data);
      setDataLoading(false);
    });
    return unsub;
  }, [user]);

  const urgent = reports.filter((r) => r.priority === "Urgent" && r.status !== STATUS.RESOLVED);
  const pending = reports.filter((r) => r.status !== STATUS.RESOLVED);
  const resolved = reports.filter((r) => r.status === STATUS.RESOLVED);
  const escalated = reports.filter((r) => r.status === STATUS.ESCALATED);
  const stale = reports.filter((r) => r.status !== STATUS.RESOLVED && daysAgo(r.updatedAt) >= 3);

  // Department breakdown
  const deptMap = {};
  reports.forEach((r) => {
    const d = r.department || "Other";
    if (!deptMap[d]) deptMap[d] = { total: 0, resolved: 0, urgent: 0 };
    deptMap[d].total++;
    if (r.status === STATUS.RESOLVED) deptMap[d].resolved++;
    if (r.priority === "Urgent") deptMap[d].urgent++;
  });
  const depts = Object.entries(deptMap).sort((a, b) => b[1].total - a[1].total);

  const displayReports = deptFilter === "All"
    ? reports.slice(0, 10)
    : reports.filter((r) => r.department === deptFilter).slice(0, 10);

  if (loading || dataLoading) {
    return (
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Sidebar>
      <Box sx={{ p: { xs: 2, md: 3 }, pt: { xs: 6, md: 3 } }}>
        {/* Header */}
        <Box sx={{ mb: 3, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
          <Box>
            <Typography variant="h5">Collector Dashboard</Typography>
            <Typography variant="body2" color="text.secondary">
              {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </Typography>
          </Box>
          <Chip
            icon={<TrendingUpIcon />}
            label={`${reports.length} Total Reports`}
            color="primary"
            variant="outlined"
          />
        </Box>

        {/* Stale alert */}
        {stale.length > 0 && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            <strong>{stale.length} report(s)</strong> have not been updated in 3+ days and need immediate attention.
          </Alert>
        )}

        {/* Stat Cards */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={6} md={3}>
            <StatCard icon={<WarningAmberIcon />} label="Urgent" value={urgent.length} color="#f44336" sub="Need immediate action" />
          </Grid>
          <Grid item xs={6} md={3}>
            <StatCard icon={<HourglassEmptyIcon />} label="Pending" value={pending.length} color="#ff9800" sub="Awaiting resolution" />
          </Grid>
          <Grid item xs={6} md={3}>
            <StatCard icon={<CheckCircleIcon />} label="Resolved" value={resolved.length} color="#4caf50" sub="Completed this month" />
          </Grid>
          <Grid item xs={6} md={3}>
            <StatCard icon={<AssignmentIcon />} label="Escalated" value={escalated.length} color="#9c27b0" sub="Need your decision" />
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          {/* Department Breakdown */}
          <Grid item xs={12} md={5}>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>Department Status</Typography>
                {depts.length === 0 && (
                  <Typography color="text.secondary" variant="body2">No reports yet.</Typography>
                )}
                {depts.slice(0, 8).map(([dept, stats]) => (
                  <Box key={dept} sx={{ mb: 2 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{dept}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {stats.resolved}/{stats.total}
                        {stats.urgent > 0 && (
                          <Chip label={`${stats.urgent} urgent`} size="small" sx={{ ml: 1, bgcolor: "#fdecea", color: "#c62828", height: 18, fontSize: 10 }} />
                        )}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={stats.total ? (stats.resolved / stats.total) * 100 : 0}
                      sx={{ borderRadius: 2, height: 6, bgcolor: "#eee", "& .MuiLinearProgress-bar": { bgcolor: "#4caf50" } }}
                    />
                  </Box>
                ))}
              </CardContent>
            </Card>
          </Grid>

          {/* Recent Reports */}
          <Grid item xs={12} md={7}>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent sx={{ pb: "16px !important" }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2, flexWrap: "wrap", gap: 1 }}>
                  <Typography variant="h6">Recent Reports</Typography>
                  <FormControl size="small" sx={{ minWidth: 140 }}>
                    <InputLabel>Department</InputLabel>
                    <Select value={deptFilter} label="Department" onChange={(e) => setDeptFilter(e.target.value)}>
                      <MenuItem value="All">All</MenuItem>
                      {depts.map(([d]) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Box>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600, color: "text.secondary" }}>Subject</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: "text.secondary" }}>Dept</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: "text.secondary" }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: "text.secondary" }}>Days</TableCell>
                        <TableCell />
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {displayReports.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={5} align="center">
                            <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>No reports found.</Typography>
                          </TableCell>
                        </TableRow>
                      )}
                      {displayReports.map((r) => (
                        <TableRow key={r.id} sx={{ "&:hover": { bgcolor: "#f5f5f5" }, cursor: "pointer" }} onClick={() => router.push(`/reports/${r.id}`)}>
                          <TableCell>
                            <Box sx={{ display: "flex", alignItems: "center" }}>
                              <PriorityDot priority={r.priority} />
                              <Typography variant="body2" sx={{ fontWeight: 500, maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {r.subject}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell><Typography variant="caption">{r.department}</Typography></TableCell>
                          <TableCell><StatusChip status={r.status} /></TableCell>
                          <TableCell>
                            <Typography variant="caption" sx={{ color: daysAgo(r.updatedAt) >= 3 ? "#f44336" : "text.secondary" }}>
                              {daysAgo(r.updatedAt)}d
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <OpenInNewIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                <Divider sx={{ mt: 2 }} />
                <Button size="small" onClick={() => router.push("/reports")} sx={{ mt: 1 }}>
                  View All Reports →
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Sidebar>
  );
}
