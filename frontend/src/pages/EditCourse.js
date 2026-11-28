import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, Container, Paper, TextField, Typography } from "@mui/material";
import api from "../api/api";
import { AuthContext } from "../context/AuthContext";
import { useContext } from "react";
export default function EditCourse() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { role } = useContext(AuthContext);
    const [form, setForm] = useState({ title: "", description: "", imageUrl: "", category: "", level: "", duration: "" });
    useEffect(() => {
        if (role !== "ADMIN") {
            navigate(`/courses/${id}`);
            return;
        }
        api.get(`/courses/${id}`).then((response) => setForm({
            title: response.data.title,
            description: response.data.description,
            imageUrl: response.data.imageUrl,
            category: response.data.category,
            level: response.data.level,
            duration: String(response.data.duration)
        })).catch(() => alert("Erro ao carregar curso."));
    }, [id, navigate, role]);
    const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
    async function handleSubmit(event) {
        event.preventDefault();
        try {
            await api.put(`/courses/${id}`, { ...form, duration: Number(form.duration) });
            alert("Curso atualizado com sucesso!");
            navigate("/courses");
        }
        catch {
            alert("Erro ao atualizar curso.");
        }
    }
    return (_jsx(Container, { maxWidth: "md", sx: { py: 5 }, children: _jsxs(Paper, { sx: { p: 4 }, children: [_jsx(Typography, { variant: "h4", gutterBottom: true, children: "Editar curso" }), _jsxs("form", { onSubmit: handleSubmit, children: [_jsx(TextField, { label: "T\u00EDtulo", fullWidth: true, required: true, margin: "normal", value: form.title, onChange: (e) => update("title", e.target.value) }), _jsx(TextField, { label: "Descri\u00E7\u00E3o", fullWidth: true, required: true, multiline: true, rows: 3, margin: "normal", value: form.description, onChange: (e) => update("description", e.target.value) }), _jsx(TextField, { label: "URL da imagem de capa", fullWidth: true, required: true, margin: "normal", value: form.imageUrl, onChange: (e) => update("imageUrl", e.target.value) }), _jsx(TextField, { label: "Categoria", fullWidth: true, required: true, margin: "normal", value: form.category, onChange: (e) => update("category", e.target.value) }), _jsx(TextField, { label: "N\u00EDvel", fullWidth: true, required: true, margin: "normal", value: form.level, onChange: (e) => update("level", e.target.value) }), _jsx(TextField, { label: "Dura\u00E7\u00E3o em horas", type: "number", fullWidth: true, required: true, margin: "normal", value: form.duration, onChange: (e) => update("duration", e.target.value) }), _jsx(Button, { type: "submit", variant: "contained", fullWidth: true, sx: { mt: 3 }, children: "Salvar altera\u00E7\u00F5es" })] })] }) }));
}
