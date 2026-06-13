"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { subscribeToReports, STATUS, ROLES, DEPARTMENTS } from "@/lib/firestore";
import Sidebar from "@/components/Sidebar";
import StatusChip from "@/components/StatusChip";
import PriorityDot from "@/components/PriorityDot";
import {
  Box, Typography, Card, CardContent, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Button, Stack, TextField,
  MenuItem, Select, FormControl, InputLabel, Chip, CircularProgress,
  InputAdornment, Fab,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";

function daysAgo(ts) {
  if (!ts) return 0;
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return Math.floor((Date.now() - d.getTime()) / 86400000);
}

export default function ReportsPage() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const [reports, setReports] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading]);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeToReports((data) => {
      setReports(data);
      setDataLoading(false);
    });
    return unsub;
  }, [user]);

  const isCollector = profile?.role === ROLES.COLLECTOR;

  const filtered = reports.filter((r) => {
    if (!isCollector && r.submittedByUid !== user?.uid) return false;
    if (search && !r.subject?.toLowerCase().includes(search.toLowerCase()) && !r.department?.toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter !== "All" && r.status !== statusFilter) return false;
    if (priorityFilter !== "All" && r.priority !== priorityFilter) return false;
    if (deptFilter !== "All" && r.department !== deptFilter) return false;
    return true;
  });

  return (
    <Sidebar>
      <Box sx={{ p: { xs: 2, md: 3 }, pt: { xs: 6, md: 3 } }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3, flexWrap: "wrap", gap: 2 }}>
          <Box>
            <Typography variant="h5">{isCollector ? "All Reports" : "My Reports"}</Typography>
            <Typography variant="body2" color="text.secondary">{filtered.length} report(s)</Typography>
          </Box>
          {!isCollector && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => router.push("/reports/new")}>
              Submit Report
            </Button>
          )}
        </Box>

        {/* Filters */}
        <Card sx={{ mb: 2, borderRadius: 3 }}>
          <CardContent sx={{ py: "12px !important" }}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems="center">
              <TextField
                size="small" placeholder="Search subject or department..." value={search}
                onChange={(e) => setSearch(e.target.value)} sx={{ flex: 1 }}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
              />
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Status</InputLabel>
                <Select value={statusFilter} label="Status" onChange={(e) => setStatusFilter(e.target.value)}>
                  <MenuItem value="All">All</MenuItem>
                  {Object.values(STATUS).map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Priority</InputLabel>
                <Select value={priorityFilter} label="Priority" onChange={(e) => setPriorityFilter(e.target.value)}>
                  <MenuItem value="All">All</MenuItem>
                  {["Urgent", "High", "Normal"].map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
                </Select>
              </FormControl>
              {isCollector && (
                <FormControl size="small" sx={{ minWidth: 140 }}>
                  <InputLabel>Department</InputLabel>
                  <Select value={deptFilter} label="Department" onChange={(e) => setDeptFilter(e.target.value)}>
                    <MenuItem value="All">All</MenuItem>
                    {DEPARTMENTS.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
                  </Select>
                </FormControl>
              )}
            </Stack>
          </CardContent>
        </Card>

        <Card sx={{ borderRadius: 3 }}>
          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: "#f5f5f5" }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Subject</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Department</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Submitted By</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Priority</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Age</TableCell>
                  <TableCell />
                </TableRow>
              </TableHead>
              <TableBody>
                {dataLoading && (
                  <TableRow><TableCell colSpan={7} align="center" sx={{ py: 4 }}><CircularProgress /></TableCell></TableRow>
                )}
                {!dataLoading && filtered.length === 0 && (
                  <TableRow><TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">No reports found.</Typography>
                  </TableCell></TableRow>
                )}
                {filtered.map((r) => (
                  <TableRow key={r.id} hover sx={{ cursor: "pointer" }} onClick={() => router.push(`/reports/${r.id}`)}>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                        <PriorityDot priority={r.priority} />
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{r.subject}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell><Typography variant="body2">{r.department}</Typography></TableCell>
                    <TableCell><Typography variant="body2">{r.submittedByName || "—"}</Typography></TableCell>
                    <TableCell>
                      <Chip label={r.priority} size="small"
                        sx={{ bgcolor: r.priority === "Urgent" ? "#fdecea" : r.priority === "High" ? "#fff3e0" : "#e8f5e9",
                          color: r.priority === "Urgent" ? "#c62828" : r.priority === "High" ? "#e65100" : "#2e7d32",
                          fontWeight: 600, fontSize: 11 }} />
                    </TableCell>
                    <TableCell><StatusChip status={r.status} /></TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: daysAgo(r.createdAt) > 7 ? "#f44336" : "text.secondary" }}>
                        {daysAgo(r.createdAt)}d
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Button size="small" onClick={(e) => { e.stopPropagation(); router.push(`/reports/${r.id}`); }}>
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>

        {/* Mobile FAB for non-collectors */}
        {!isCollector && (
          <Fab color="primary" sx={{ position: "fixed", bottom: 24, right: 24, display: { md: "none" } }}
            onClick={() => router.push("/reports/new")}>
            <AddIcon />
          </Fab>
        )}
      </Box>
    </Sidebar>
  );
}
