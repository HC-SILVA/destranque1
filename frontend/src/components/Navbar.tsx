import { useState, useContext, useEffect } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Button,
  Box
  ,Badge, Menu, MenuItem
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import PostAddIcon from "@mui/icons-material/PostAdd";
import CommentIcon from "@mui/icons-material/Comment";
import LogoutIcon from "@mui/icons-material/Logout";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import EditIcon from "@mui/icons-material/Edit";
import SchoolIcon from "@mui/icons-material/School";
import NotificationsIcon from "@mui/icons-material/Notifications";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../api/api";

interface NotificationItem {
  id: number;
  message: string;
  read: boolean;
}

export default function NavBar() {
  const [open, setOpen] = useState(false);
  const [notificationAnchor, setNotificationAnchor] = useState<null | HTMLElement>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const { userName, token } = useContext(AuthContext);

  useEffect(() => {
    if (!token) {
      setNotifications([]);
      return;
    }
    api.get("/notifications").then((response) => setNotifications(response.data)).catch(() => undefined);
  }, [token]);

  async function readNotification(notification: NotificationItem) {
    if (!notification.read) {
      await api.put(`/notifications/${notification.id}/read`);
      setNotifications((current) => current.map((item) => item.id === notification.id ? { ...item, read: true } : item));
    }
  }

  const toggleDrawer = (state: boolean) => () => {
    setOpen(state);
  };

  const privateItems = [
    { text: "Avaliações", path: "/posts", icon: <PostAddIcon /> },
    { text: "Cursos", path: "/courses", icon: <SchoolIcon /> },
    { text: "Comentários", path: "/comments", icon: <CommentIcon /> },
    { text: "Perfil", path: "/profile", icon: <AccountCircleIcon /> },
    { text: "Editar Perfil", path: "/profile/edit", icon: <EditIcon /> },
    { text: "Logout", path: "/logout", icon: <LogoutIcon /> },
  ];
  const publicItems = [
    { text: "Início", path: "/", icon: <SchoolIcon /> },
    { text: "Avaliações", path: "/posts", icon: <PostAddIcon /> },
    { text: "Cursos", path: "/courses", icon: <SchoolIcon /> },
    { text: "Comentários", path: "/comments", icon: <CommentIcon /> },
    { text: "Entrar", path: "/login", icon: <AccountCircleIcon /> },
    { text: "Criar conta", path: "/register", icon: <EditIcon /> },
  ];
  const menuItems = token ? privateItems : publicItems;

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          {/* Ícone de menu para telas pequenas */}
          <IconButton
            edge="start"
            color="inherit"
            aria-label="menu"
            sx={{ mr: 2, display: { xs: "block", md: "none" } }}
            onClick={toggleDrawer(true)}
          >
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Destranque1 {userName ? `- Bem-vindo, ${userName}` : ""}
          </Typography>

          {token && <>
            <IconButton color="inherit" onClick={(event) => setNotificationAnchor(event.currentTarget)} aria-label="notificações">
              <Badge badgeContent={notifications.filter((item) => !item.read).length} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>
            <Menu anchorEl={notificationAnchor} open={Boolean(notificationAnchor)} onClose={() => setNotificationAnchor(null)}>
              {notifications.length === 0 && <MenuItem>Nenhuma notificação</MenuItem>}
              {notifications.map((notification) => (
                <MenuItem key={notification.id} onClick={() => readNotification(notification)} sx={{ maxWidth: 360, whiteSpace: "normal", fontWeight: notification.read ? "normal" : "bold" }}>
                  {notification.message}
                </MenuItem>
              ))}
            </Menu>
          </>}

          {/* Botões visíveis em telas médias/grandes */}
          <Box sx={{ display: { xs: "none", md: "block" } }}>
            {menuItems.map((item) => (
              <Button
                key={item.text}
                color="inherit"
                component={Link}
                to={item.path}
                startIcon={item.icon}
              >
                {item.text}
              </Button>
            ))}
          </Box>
        </Toolbar>
      </AppBar>

      {/* Drawer lateral para mobile */}
      <Drawer anchor="left" open={open} onClose={toggleDrawer(false)}>
        <List sx={{ width: 250 }}>
          {menuItems.map((item) => (
            <ListItem key={item.text} disablePadding>
              <ListItemButton
                component={Link}
                to={item.path}
                onClick={toggleDrawer(false)}
              >
                {item.icon}
                <ListItemText primary={item.text} sx={{ ml: 1 }} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Drawer>
    </>
  );
}
