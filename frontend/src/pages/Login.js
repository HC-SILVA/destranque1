import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "../components/Navbar";
import { AuthContext } from "../context/AuthContext";
import api from "../api/api";
import { Container, TextField, Button, Typography, Box, Paper } from "@mui/material";
export default function Login() {
    const { setToken, setUserId, setRole, setUserName } = useContext(AuthContext);
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    async function handleSubmit(e) {
        e.preventDefault();
        try {
            const res = await api.post("/auth/login", { email, password });
            setToken(res.data.token);
            setUserId(res.data.user.id);
            setRole(res.data.user.role);
            setUserName(res.data.user.name);
            alert("Login realizado com sucesso!");
            navigate("/posts");
        }
        catch {
            alert("Erro ao fazer login.");
        }
    }
    return (_jsxs(_Fragment, { children: [_jsx(NavBar, {}), _jsx(Container, { maxWidth: "sm", children: _jsxs(Paper, { elevation: 3, sx: { p: 4, mt: 6 }, children: [_jsx(Typography, { variant: "h4", gutterBottom: true, children: "Login" }), _jsxs(Box, { component: "form", onSubmit: handleSubmit, children: [_jsx(TextField, { label: "Email", type: "email", fullWidth: true, margin: "normal", value: email, onChange: (e) => setEmail(e.target.value), required: true }), _jsx(TextField, { label: "Senha", type: "password", fullWidth: true, margin: "normal", value: password, onChange: (e) => setPassword(e.target.value), required: true }), _jsx(Button, { type: "submit", variant: "contained", color: "primary", fullWidth: true, sx: { mt: 2 }, children: "Entrar" })] })] }) })] }));
}
