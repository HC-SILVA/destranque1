import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Box, Button, Card, CardContent, CardMedia, Chip, Container, Typography } from "@mui/material";
import api from "../api/api";
import { AuthContext } from "../context/AuthContext";
import { useContext } from "react";
export default function CourseDetails() {
    const { id } = useParams();
    const [course, setCourse] = useState(null);
    const { role } = useContext(AuthContext);
    useEffect(() => {
        api.get(`/courses/${id}`).then((courseResponse) => {
            setCourse(courseResponse.data);
        }).catch(() => alert("Erro ao carregar curso."));
    }, [id]);
    if (!course)
        return _jsx(Container, { sx: { py: 6 }, children: _jsx(Typography, { children: "Carregando curso..." }) });
    return (_jsxs(Container, { sx: { py: 4 }, children: [_jsxs(Card, { sx: { mb: 4, overflow: "hidden" }, children: [_jsx(CardMedia, { component: "img", height: "300", image: course.imageUrl, alt: course.title }), _jsxs(CardContent, { sx: { p: 4 }, children: [_jsx(Chip, { label: course.category, color: "primary", sx: { mb: 2 } }), _jsx(Typography, { variant: "h2", gutterBottom: true, children: course.title }), _jsx(Typography, { variant: "h6", color: "text.secondary", children: course.description }), _jsxs(Typography, { sx: { mt: 2 }, children: [course.level, " \u00B7 ", course.duration, " horas \u00B7 ", course.lessons.length, " aulas"] }), role === "USER" && _jsx(Button, { variant: "contained", disabled: true, sx: { mt: 3 }, children: "Em breve" })] })] }), _jsx(Typography, { variant: "h4", gutterBottom: true, children: "Conte\u00FAdo do curso" }), course.lessons.map((lesson) => (_jsx(Card, { sx: { mb: 3 }, children: _jsxs(CardContent, { children: [_jsxs(Typography, { variant: "h5", children: [lesson.position, ". ", lesson.title] }), _jsx(Typography, { sx: { my: 2 }, children: lesson.content }), lesson.videoUrl && _jsx(Box, { component: "video", controls: true, width: "100%", src: lesson.videoUrl, sx: { maxHeight: 420, bgcolor: "#111" } })] }) }, lesson.id)))] }));
}
