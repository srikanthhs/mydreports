"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { subscribeToReports, STATUS, ROLES, DEPARTMENTS } from "@/lib/firestore";
import Sidebar from "@/components/Sidebar";
import {
  Box, Card, CardContent, Typography, Grid, CircularProgress,
  Table, TableBody, TableCell, TableHead, TableRow, TableContainer,
  LinearProgress, Chip,
} from "@mui/material";

export default function AnalyticsPage() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const [reports, setReports] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!loading && profile?.role !== ROLES.COLLECTOR) router.replace("/reports");
  }, [profile, loading]);

  useEffect(() => {
    if (!user) return;
    return subscribeToReports((data) => { setReports(data); setDataLoading(false); });
  }, [user]);

  const total = reports.length;
  const resolved = reports.filter((r) => r.status === STATUS.RESOLVED).length;
  const resolutionRate = total ? Math.round((resolved / total) * 100) : 0;

  // By department
  const byDept = {};
  DEPARTMENTS.forEach((d) => { byDept[d] = { total: 0, resolved: 0, urgent: 0, pending: 0 }; });
  reports.forEach((r) => {
    const d = r.department || "Other";
    if (!byDept[d]) byDept[d] = { total: 0, resolved: 0, urgent: 0, pending: 0 };
    byDept[d].total++;
    if (r.status === STATUS.RESOLVED) byDept[d].resolved++;
    if (r.priority === "Urgent") byDept[d].urgent++;
    if (r.status !== STATUS.RESOLVED) byDept[d].pending++;
  });
  const deptRows = Object.entries(byDept).filter(([, v]) => v.total > 0).sort((a, b) => b[1].total - a[1].total);

  // By submitter role
  const byRole = {};
  reports.forEach((r) => {
    const role = r.submittedByRole || "unknown";
    if (!byRole[role]) byRole[role] = 0;
    byRole[role]++;
  });

  if (loading || dataLoading) return <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}><CircularProgress /></Box>;

  return (
    <Sidebar>
      <Box sx={{ p: { xs: 2, md: 3 }, pt: { xs: 6, md: 3 } }}>
        <Typography variant="h5" sx={{ mb: 3 }}>Analytics</Typography>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          {[
            { label: "Total Reports", value: total, color: "#1a237e" },
            { label: "Resolved", value: resolved, color: "#2e7d32" },
            { label: "Resolution Rate", value: `${resolutionRate}%`, color: "#0288d1" },
            { label: "Avg per Dept", value: total ? Math.round(total / (deptRows.length || 1)) : 0, color: "#e65100" },
          ].map((stat) => (
            <Grid item xs={6} md={3} key={stat.label}>
              <Card sx={{ borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="body2" color="text.secondary">{stat.label}</Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: stat.color }}>{stat.value}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>Department-wise Summary</Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead sx={{ bgcolor: "#f5f5f5" }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Department</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Total</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Pending</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Urgent</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Resolved %</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {deptRows.map(([dept, stats]) => (
                        <TableRow key={dept} hover>
                          <TableCell><Typography variant="body2" sx={{ fontWeight: 500 }}>{dept}</Typography></TableCell>
                          <TableCell>{stats.total}</TableCell>
                          <TableCell>
                            <Chip label={stats.pending} size="small"
                              sx={{ bgcolor: stats.pending > 0 ? "#fff3e0" : "#e8f5e9", color: stats.pending > 0 ? "#e65100" : "#2e7d32", fontWeight: 600, fontSize: 11 }} />
                          </TableCell>
                          <TableCell>
                            {stats.urgent > 0 && <Chip label={stats.urgent} size="small" sx={{ bgcolor: "#fdecea", color: "#c62828", fontWeight: 600, fontSize: 11 }} />}
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                              <LinearProgress variant="determinate"
                                value={stats.total ? (stats.resolved / stats.total) * 100 : 0}
                                sx={{ flex: 1, height: 6, borderRadius: 3, bgcolor: "#eee", "& .MuiLinearProgress-bar": { bgcolor: "#4caf50" } }} />
                              <Typography variant="caption">{stats.total ? Math.round((stats.resolved / stats.total) * 100) : 0}%</Typography>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>Reports by Source</Typography>
                {Object.entries(byRole).map(([role, count]) => (
                  <Box key={role} sx={{ mb: 2 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                      <Typography variant="body2" sx={{ textTransform: "capitalize" }}>{role.replace("_", " ")}</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{count}</Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={total ? (count / total) * 100 : 0}
                      sx={{ height: 6, borderRadius: 3, bgcolor: "#eee", "& .MuiLinearProgress-bar": { bgcolor: "#1a237e" } }} />
                  </Box>
                ))}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Sidebar>
  );
}
