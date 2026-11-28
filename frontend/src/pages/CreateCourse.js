import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Container, MenuItem, Paper, TextField, Typography } from "@mui/material";
import api from "../api/api";
const cover = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80";
export default function CreateCourse() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ title: "", description: "", imageUrl: cover, category: "Tecnologia", level: "Iniciante", duration: "", lessonTitle: "", lessonContent: "", videoUrl: "" });
    const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
    async function handleSubmit(event) {
        event.preventDefault();
        try {
            await api.post("/courses", {
                title: form.title, description: form.description, imageUrl: form.imageUrl, category: form.category, level: form.level, duration: Number(form.duration),
                lessons: [{ title: form.lessonTitle, content: form.lessonContent, videoUrl: form.videoUrl, position: 1 }]
            });
            alert("Curso criado com sucesso!");
            navigate("/courses");
        }
        catch {
            alert("Erro ao criar curso.");
        }
    }
    return (_jsx(Container, { maxWidth: "md", sx: { py: 5 }, children: _jsxs(Paper, { sx: { p: 4 }, children: [_jsx(Typography, { variant: "h4", gutterBottom: true, children: "Novo curso" }), _jsxs("form", { onSubmit: handleSubmit, children: [_jsx(TextField, { label: "T\u00EDtulo", fullWidth: true, required: true, margin: "normal", value: form.title, onChange: (e) => update("title", e.target.value) }), _jsx(TextField, { label: "Descri\u00E7\u00E3o", fullWidth: true, required: true, multiline: true, rows: 3, margin: "normal", value: form.description, onChange: (e) => update("description", e.target.value) }), _jsx(TextField, { label: "URL da imagem de capa", fullWidth: true, required: true, margin: "normal", value: form.imageUrl, onChange: (e) => update("imageUrl", e.target.value) }), _jsx(TextField, { label: "Categoria", fullWidth: true, required: true, margin: "normal", value: form.category, onChange: (e) => update("category", e.target.value) }), _jsxs(TextField, { select: true, label: "N\u00EDvel", fullWidth: true, margin: "normal", value: form.level, onChange: (e) => update("level", e.target.value), children: [_jsx(MenuItem, { value: "Iniciante", children: "Iniciante" }), _jsx(MenuItem, { value: "Intermedi\u00E1rio", children: "Intermedi\u00E1rio" }), _jsx(MenuItem, { value: "Avan\u00E7ado", children: "Avan\u00E7ado" })] }), _jsx(TextField, { label: "Dura\u00E7\u00E3o em horas", type: "number", fullWidth: true, required: true, margin: "normal", value: form.duration, onChange: (e) => update("duration", e.target.value) }), _jsx(Typography, { variant: "h6", sx: { mt: 3 }, children: "Primeira aula visual" }), _jsx(TextField, { label: "T\u00EDtulo da aula", fullWidth: true, required: true, margin: "normal", value: form.lessonTitle, onChange: (e) => update("lessonTitle", e.target.value) }), _jsx(TextField, { label: "Conte\u00FAdo da aula", fullWidth: true, required: true, multiline: true, rows: 3, margin: "normal", value: form.lessonContent, onChange: (e) => update("lessonContent", e.target.value) }), _jsx(TextField, { label: "URL do v\u00EDdeo", fullWidth: true, margin: "normal", value: form.videoUrl, onChange: (e) => update("videoUrl", e.target.value) }), _jsx(Button, { type: "submit", variant: "contained", fullWidth: true, sx: { mt: 3 }, children: "Publicar curso" })] })] }) }));
}
