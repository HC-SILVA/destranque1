import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useContext, useEffect } from "react";
import { AppBar, Toolbar, Typography, IconButton, Drawer, List, ListItem, ListItemButton, ListItemText, Button, Box, Badge, Menu, MenuItem } from "@mui/material";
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
export default function NavBar() {
    const [open, setOpen] = useState(false);
    const [notificationAnchor, setNotificationAnchor] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const { userName, token } = useContext(AuthContext);
    useEffect(() => {
        api.get("/notifications").then((response) => setNotifications(response.data)).catch(() => undefined);
    }, []);
    async function readNotification(notification) {
        if (!notification.read) {
            await api.put(`/notifications/${notification.id}/read`);
            setNotifications((current) => current.map((item) => item.id === notification.id ? { ...item, read: true } : item));
        }
    }
    const toggleDrawer = (state) => () => {
        setOpen(state);
    };
    const privateItems = [
        { text: "Avaliações", path: "/posts", icon: _jsx(PostAddIcon, {}) },
        { text: "Cursos", path: "/courses", icon: _jsx(SchoolIcon, {}) },
        { text: "Comentários", path: "/comments", icon: _jsx(CommentIcon, {}) },
        { text: "Perfil", path: "/profile", icon: _jsx(AccountCircleIcon, {}) },
        { text: "Editar Perfil", path: "/profile/edit", icon: _jsx(EditIcon, {}) },
        { text: "Logout", path: "/logout", icon: _jsx(LogoutIcon, {}) },
    ];
    const publicItems = [
        { text: "Início", path: "/", icon: _jsx(SchoolIcon, {}) },
        { text: "Entrar", path: "/login", icon: _jsx(AccountCircleIcon, {}) },
        { text: "Criar conta", path: "/register", icon: _jsx(EditIcon, {}) },
    ];
    const menuItems = token ? privateItems : publicItems;
    return (_jsxs(_Fragment, { children: [_jsx(AppBar, { position: "static", children: _jsxs(Toolbar, { children: [_jsx(IconButton, { edge: "start", color: "inherit", "aria-label": "menu", sx: { mr: 2, display: { xs: "block", md: "none" } }, onClick: toggleDrawer(true), children: _jsx(MenuIcon, {}) }), _jsxs(Typography, { variant: "h6", sx: { flexGrow: 1 }, children: ["Destranque1 ", userName ? `- Bem-vindo, ${userName}` : ""] }), _jsx(IconButton, { color: "inherit", onClick: (event) => setNotificationAnchor(event.currentTarget), "aria-label": "notifica\u00E7\u00F5es", children: _jsx(Badge, { badgeContent: notifications.filter((item) => !item.read).length, color: "error", children: _jsx(NotificationsIcon, {}) }) }), _jsxs(Menu, { anchorEl: notificationAnchor, open: Boolean(notificationAnchor), onClose: () => setNotificationAnchor(null), children: [notifications.length === 0 && _jsx(MenuItem, { children: "Nenhuma notifica\u00E7\u00E3o" }), notifications.map((notification) => (_jsx(MenuItem, { onClick: () => readNotification(notification), sx: { maxWidth: 360, whiteSpace: "normal", fontWeight: notification.read ? "normal" : "bold" }, children: notification.message }, notification.id)))] }), _jsx(Box, { sx: { display: { xs: "none", md: "block" } }, children: menuItems.map((item) => (_jsx(Button, { color: "inherit", component: Link, to: item.path, startIcon: item.icon, children: item.text }, item.text))) })] }) }), _jsx(Drawer, { anchor: "left", open: open, onClose: toggleDrawer(false), children: _jsx(List, { sx: { width: 250 }, children: menuItems.map((item) => (_jsx(ListItem, { disablePadding: true, children: _jsxs(ListItemButton, { component: Link, to: item.path, onClick: toggleDrawer(false), children: [item.icon, _jsx(ListItemText, { primary: item.text, sx: { ml: 1 } })] }) }, item.text))) }) })] }));
}
