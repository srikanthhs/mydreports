"use client";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
  Toolbar, Box, Typography, Divider, Avatar, IconButton,
  useMediaQuery, useTheme, Tooltip, Chip,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import AssignmentIcon from "@mui/icons-material/Assignment";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import GroupIcon from "@mui/icons-material/Group";
import BarChartIcon from "@mui/icons-material/BarChart";
import LogoutIcon from "@mui/icons-material/Logout";
import MenuIcon from "@mui/icons-material/Menu";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import { useAuth } from "@/contexts/AuthContext";
import { ROLES } from "@/lib/firestore";

const DRAWER_WIDTH = 240;
const MINI_WIDTH = 64;

const navItems = [
  { label: "Dashboard", icon: <DashboardIcon />, path: "/dashboard", roles: [ROLES.COLLECTOR] },
  { label: "All Reports", icon: <AssignmentIcon />, path: "/reports", roles: [ROLES.COLLECTOR, ROLES.BDO, ROLES.TAHSILDAR, ROLES.LINE_DEPT] },
  { label: "Submit Report", icon: <AddCircleIcon />, path: "/reports/new", roles: [ROLES.BDO, ROLES.TAHSILDAR, ROLES.LINE_DEPT] },
  { label: "Analytics", icon: <BarChartIcon />, path: "/analytics", roles: [ROLES.COLLECTOR] },
  { label: "Manage Users", icon: <GroupIcon />, path: "/users", roles: [ROLES.COLLECTOR] },
];

export default function Sidebar({ children }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [open, setOpen] = useState(!isMobile);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, profile, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const role = profile?.role || ROLES.LINE_DEPT;
  const filtered = navItems.filter((n) => n.roles.includes(role));

  const handleNav = (path) => {
    router.push(path);
    if (isMobile) setMobileOpen(false);
  };

  const drawerContent = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column", bgcolor: "#1a237e" }}>
      <Toolbar sx={{ px: 2, py: 1.5 }}>
        <AccountBalanceIcon sx={{ color: "#fff", mr: 1 }} />
        {(open || isMobile) && (
          <Box>
            <Typography variant="subtitle1" sx={{ color: "#fff", fontWeight: 700, lineHeight: 1.2 }}>
              MyDistrict
            </Typography>
            <Typography variant="caption" sx={{ color: "#90caf9" }}>
              Collector Portal
            </Typography>
          </Box>
        )}
        {!isMobile && (
          <IconButton onClick={() => setOpen(!open)} sx={{ ml: "auto", color: "#fff" }}>
            {open ? <ChevronLeftIcon /> : <MenuIcon />}
          </IconButton>
        )}
      </Toolbar>
      <Divider sx={{ borderColor: "rgba(255,255,255,0.15)" }} />

      <List sx={{ flex: 1, px: 1, mt: 1 }}>
        {filtered.map((item) => {
          const active = pathname === item.path;
          return (
            <Tooltip key={item.path} title={!open && !isMobile ? item.label : ""} placement="right">
              <ListItem disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => handleNav(item.path)}
                  sx={{
                    borderRadius: 2,
                    bgcolor: active ? "rgba(255,255,255,0.15)" : "transparent",
                    "&:hover": { bgcolor: "rgba(255,255,255,0.1)" },
                    minHeight: 48,
                    px: open || isMobile ? 2 : 1.5,
                    justifyContent: open || isMobile ? "initial" : "center",
                  }}
                >
                  <ListItemIcon sx={{ color: active ? "#fff" : "#90caf9", minWidth: open || isMobile ? 40 : "auto" }}>
                    {item.icon}
                  </ListItemIcon>
                  {(open || isMobile) && (
                    <ListItemText
                      primary={item.label}
                      sx={{ "& .MuiTypography-root": { color: active ? "#fff" : "#90caf9", fontWeight: active ? 600 : 400 } }}
                    />
                  )}
                </ListItemButton>
              </ListItem>
            </Tooltip>
          );
        })}
      </List>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.15)" }} />
      <Box sx={{ p: 2, display: "flex", alignItems: "center", gap: 1 }}>
        <Avatar src={user?.photoURL} sx={{ width: 36, height: 36 }} />
        {(open || isMobile) && (
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" sx={{ color: "#fff", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {user?.displayName?.split(" ")[0] || "User"}
            </Typography>
            <Chip label={profile?.role || "Officer"} size="small" sx={{ bgcolor: "rgba(255,255,255,0.15)", color: "#90caf9", height: 18, fontSize: 10 }} />
          </Box>
        )}
        <Tooltip title="Logout">
          <IconButton onClick={logout} sx={{ color: "#90caf9" }}>
            <LogoutIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {isMobile ? (
        <>
          <IconButton
            onClick={() => setMobileOpen(true)}
            sx={{ position: "fixed", top: 12, left: 12, zIndex: 1300, bgcolor: "#1a237e", color: "#fff", "&:hover": { bgcolor: "#283593" } }}
          >
            <MenuIcon />
          </IconButton>
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            ModalProps={{ keepMounted: true }}
            sx={{ "& .MuiDrawer-paper": { width: DRAWER_WIDTH, boxSizing: "border-box" } }}
          >
            {drawerContent}
          </Drawer>
        </>
      ) : (
        <Drawer
          variant="permanent"
          sx={{
            width: open ? DRAWER_WIDTH : MINI_WIDTH,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: open ? DRAWER_WIDTH : MINI_WIDTH,
              transition: theme.transitions.create("width", { easing: theme.transitions.easing.sharp, duration: 300 }),
              overflowX: "hidden",
              boxSizing: "border-box",
            },
          }}
        >
          {drawerContent}
        </Drawer>
      )}
      <Box component="main" sx={{ flex: 1, minWidth: 0, bgcolor: "#f5f5f5", minHeight: "100vh" }}>
        {isMobile && <Toolbar />}
        {children}
      </Box>
    </Box>
  );
}
