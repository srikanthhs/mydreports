"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { doc, setDoc } from "firebase/firestore";
import {
  Box, Card, CardContent, Typography, TextField, MenuItem,
  Button, Avatar, CircularProgress, Alert,
} from "@mui/material";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import { DEPARTMENTS, BLOCKS, ROLES } from "@/lib/firestore";

const ROLE_LABELS = [
  { value: ROLES.COLLECTOR, label: "District Collector" },
  { value: ROLES.BDO, label: "Block Development Officer (BDO)" },
  { value: ROLES.TAHSILDAR, label: "Tahsildar" },
  { value: ROLES.LINE_DEPT, label: "Line Department Officer" },
];

export default function SetupPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ role: "", department: "", block: "", designation: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.role) return setError("Please select your role.");
    setLoading(true);
    try {
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name: user.displayName,
        email: user.email,
        photoURL: user.photoURL,
        ...form,
        createdAt: new Date().toISOString(),
      });
      router.replace(form.role === ROLES.COLLECTOR ? "/dashboard" : "/reports");
    } catch (err) {
      setError("Failed to save profile. Try again.");
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #1a237e 0%, #0288d1 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
      }}
    >
      <Card sx={{ maxWidth: 480, width: "100%", borderRadius: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
            <Avatar sx={{ bgcolor: "#1a237e" }}><AccountBalanceIcon /></Avatar>
            <Box>
              <Typography variant="h6">Complete Your Profile</Typography>
              <Typography variant="body2" color="text.secondary">{user?.displayName}</Typography>
            </Box>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <TextField
              select fullWidth label="Your Role" value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              sx={{ mb: 2 }} required
            >
              {ROLE_LABELS.map((r) => <MenuItem key={r.value} value={r.value}>{r.label}</MenuItem>)}
            </TextField>

            {form.role && form.role !== ROLES.COLLECTOR && (
              <>
                <TextField
                  fullWidth label="Designation / Name" value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                  sx={{ mb: 2 }} placeholder="e.g. Tahsildar, Krishnagiri Taluk"
                />
                <TextField
                  select fullWidth label="Department" value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  sx={{ mb: 2 }}
                >
                  {DEPARTMENTS.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
                </TextField>
                {(form.role === ROLES.BDO) && (
                  <TextField
                    select fullWidth label="Block" value={form.block}
                    onChange={(e) => setForm({ ...form, block: e.target.value })}
                    sx={{ mb: 2 }}
                  >
                    {BLOCKS.map((b) => <MenuItem key={b} value={b}>{b}</MenuItem>)}
                  </TextField>
                )}
              </>
            )}

            <Button
              type="submit" variant="contained" fullWidth size="large"
              disabled={loading} sx={{ mt: 1, py: 1.5 }}
            >
              {loading ? <CircularProgress size={24} /> : "Enter Portal"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}
