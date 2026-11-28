import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Box, Button, Card, CardContent, CardMedia, Chip, Typography } from "@mui/material";
import api from "../api/api";
import { AuthContext } from "../context/AuthContext";
import { useContext } from "react";
export default function Courses() {
    const [courses, setCourses] = useState([]);
    const { role } = useContext(AuthContext);
    useEffect(() => {
        api.get("/courses?page=1").then((response) => setCourses(response.data)).catch(() => alert("Erro ao carregar cursos."));
    }, []);
    return (_jsxs("main", { style: { padding: "2rem", maxWidth: 1200, margin: "0 auto" }, children: [_jsx(Typography, { variant: "h3", gutterBottom: true, children: "Explore cursos" }), _jsx(Typography, { variant: "subtitle1", color: "text.secondary", gutterBottom: true, children: "Aprenda no seu ritmo com conte\u00FAdos visuais e aulas pr\u00E1ticas." }), role === "ADMIN" && _jsx(Button, { component: Link, to: "/courses/new", variant: "contained", sx: { my: 2 }, children: "Criar curso" }), _jsx(Box, { sx: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 3 }, children: courses.map((course) => (_jsx(Box, { children: _jsxs(Card, { sx: { height: "100%", display: "flex", flexDirection: "column" }, children: [_jsx(CardMedia, { component: "img", height: "190", image: course.imageUrl, alt: course.title }), _jsxs(CardContent, { sx: { flexGrow: 1 }, children: [_jsx(Chip, { label: course.category, size: "small", color: "primary", sx: { mb: 1 } }), _jsx(Typography, { variant: "h5", gutterBottom: true, children: course.title }), _jsx(Typography, { color: "text.secondary", sx: { mb: 2 }, children: course.description }), _jsxs(Typography, { variant: "body2", children: [course.level, " \u00B7 ", course.duration, "h \u00B7 ", course.lessons.length, " aulas"] }), _jsx(Button, { component: Link, to: `/courses/${course.id}`, variant: "outlined", sx: { mt: 2 }, children: "Ver curso" }), role === "ADMIN" && _jsx(Button, { component: Link, to: `/courses/${course.id}/edit`, variant: "text", sx: { mt: 2, ml: 1 }, children: "Editar curso" })] })] }) }, course.id))) })] }));
}
