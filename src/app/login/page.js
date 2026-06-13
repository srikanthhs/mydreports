"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import {
  Box, Button, Card, CardContent, Typography, CircularProgress, Avatar,
} from "@mui/material";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import GoogleIcon from "@mui/icons-material/Google";

export default function LoginPage() {
  const { user, loginWithGoogle, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) router.replace("/");
  }, [user, loading]);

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
      <Card sx={{ maxWidth: 400, width: "100%", borderRadius: 3 }}>
        <CardContent sx={{ p: 5, textAlign: "center" }}>
          <Avatar sx={{ bgcolor: "#1a237e", width: 64, height: 64, mx: "auto", mb: 2 }}>
            <AccountBalanceIcon sx={{ fontSize: 36 }} />
          </Avatar>
          <Typography variant="h5" sx={{ mb: 0.5 }}>MyDistrict Portal</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            District Collector Reporting System
          </Typography>

          {loading ? (
            <CircularProgress />
          ) : (
            <Button
              variant="contained"
              size="large"
              fullWidth
              startIcon={<GoogleIcon />}
              onClick={loginWithGoogle}
              sx={{
                bgcolor: "#fff",
                color: "#333",
                border: "1px solid #ddd",
                "&:hover": { bgcolor: "#f5f5f5" },
                py: 1.5,
              }}
            >
              Sign in with Google
            </Button>
          )}

          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 3 }}>
            Authorised personnel only · Tamil Nadu Government
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
