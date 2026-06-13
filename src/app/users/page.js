"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { collection, getDocs, updateDoc, doc } from "firebase/firestore";
import { ROLES } from "@/lib/firestore";
import Sidebar from "@/components/Sidebar";
import {
  Box, Card, CardContent, Typography, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Avatar, Chip, Select,
  MenuItem, CircularProgress, Alert,
} from "@mui/material";

const ROLE_LABELS = {
  [ROLES.COLLECTOR]: "Collector",
  [ROLES.BDO]: "BDO",
  [ROLES.TAHSILDAR]: "Tahsildar",
  [ROLES.LINE_DEPT]: "Line Department",
};

export default function UsersPage() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [saving, setSaving] = useState(null);

  useEffect(() => {
    if (!loading && profile?.role !== ROLES.COLLECTOR) router.replace("/reports");
  }, [profile, loading]);

  useEffect(() => {
    if (!user) return;
    getDocs(collection(db, "users")).then((snap) => {
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setDataLoading(false);
    });
  }, [user]);

  const changeRole = async (userId, role) => {
    setSaving(userId);
    await updateDoc(doc(db, "users", userId), { role });
    setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, role } : u));
    setSaving(null);
  };

  return (
    <Sidebar>
      <Box sx={{ p: { xs: 2, md: 3 }, pt: { xs: 6, md: 3 } }}>
        <Typography variant="h5" sx={{ mb: 0.5 }}>Manage Users</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Assign roles to officers who have signed in.
        </Typography>

        <Alert severity="info" sx={{ mb: 2 }}>
          Users appear here after they sign in for the first time. Assign their role to give them access.
        </Alert>

        <Card sx={{ borderRadius: 3 }}>
          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: "#f5f5f5" }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Officer</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Department</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Role</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {dataLoading && <TableRow><TableCell colSpan={4} align="center" sx={{ py: 4 }}><CircularProgress /></TableCell></TableRow>}
                {users.map((u) => (
                  <TableRow key={u.id} hover>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Avatar src={u.photoURL} sx={{ width: 36, height: 36 }} />
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{u.name}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell><Typography variant="body2">{u.email}</Typography></TableCell>
                    <TableCell><Typography variant="body2">{u.department || "—"}</Typography></TableCell>
                    <TableCell>
                      {saving === u.id ? <CircularProgress size={20} /> : (
                        <Select size="small" value={u.role || ""} onChange={(e) => changeRole(u.id, e.target.value)}
                          sx={{ minWidth: 160 }} disabled={u.uid === user?.uid}>
                          {Object.entries(ROLE_LABELS).map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
                        </Select>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      </Box>
    </Sidebar>
  );
}
