import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../api/api";
import { Container, Typography, Paper, TextField, Button, Box } from "@mui/material";
import { useNavigate } from "react-router-dom";
export default function CreatePost() {
    const { token } = useContext(AuthContext);
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const navigate = useNavigate();
    async function handleSubmit(e) {
        e.preventDefault();
        try {
            await api.post("/posts", { title, content }, { headers: { Authorization: `Bearer ${token}` } });
            alert("Avaliação criada com sucesso!");
            navigate("/posts");
        }
        catch {
            alert("Erro ao criar post.");
        }
    }
    return (_jsx(Container, { maxWidth: "sm", children: _jsxs(Paper, { elevation: 3, sx: { p: 4, mt: 6 }, children: [_jsx(Typography, { variant: "h4", gutterBottom: true, children: "Nova avalia\u00E7\u00E3o" }), _jsxs(Box, { component: "form", onSubmit: handleSubmit, children: [_jsx(TextField, { label: "T\u00EDtulo da avalia\u00E7\u00E3o", fullWidth: true, margin: "normal", value: title, onChange: (e) => setTitle(e.target.value), required: true }), _jsx(TextField, { label: "Conte\u00FAdo da avalia\u00E7\u00E3o", fullWidth: true, margin: "normal", multiline: true, rows: 4, value: content, onChange: (e) => setContent(e.target.value), required: true }), _jsx(Button, { type: "submit", variant: "contained", color: "primary", fullWidth: true, sx: { mt: 2 }, children: "Publicar avalia\u00E7\u00E3o" })] })] }) }));
}
