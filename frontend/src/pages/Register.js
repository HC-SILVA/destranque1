import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "../components/Navbar";
import { validarCPF, validarEmail, validarSenha } from "../utils/validators";
import api from "../api/api";
import { Container, TextField, Button, Typography, Box, Paper } from "@mui/material";
export default function Register() {
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [cpf, setCpf] = useState("");
    async function handleSubmit(e) {
        e.preventDefault();
        if (password !== confirmPassword) {
            alert("As senhas não conferem.");
            return;
        }
        if (!validarEmail(email) || !validarSenha(password) || !validarCPF(cpf)) {
            alert("Confira o e-mail, a senha e o CPF informados.");
            return;
        }
        try {
            await api.post("/auth/register", { name, email, password, cpf });
            alert("Cadastro realizado com sucesso!");
            navigate("/login");
        }
        catch {
            alert("Erro ao cadastrar usuário.");
        }
    }
    return (_jsxs(_Fragment, { children: [_jsx(NavBar, {}), _jsx(Container, { maxWidth: "sm", children: _jsxs(Paper, { elevation: 3, sx: { p: 4, mt: 6 }, children: [_jsx(Typography, { variant: "h4", gutterBottom: true, children: "Cadastro" }), _jsxs(Box, { component: "form", onSubmit: handleSubmit, children: [_jsx(TextField, { label: "Nome", fullWidth: true, margin: "normal", value: name, onChange: (e) => setName(e.target.value), required: true }), _jsx(TextField, { label: "Email", type: "email", fullWidth: true, margin: "normal", value: email, onChange: (e) => setEmail(e.target.value), required: true }), _jsx(TextField, { label: "Senha", type: "password", fullWidth: true, margin: "normal", value: password, onChange: (e) => setPassword(e.target.value), required: true }), _jsx(TextField, { label: "Confirmar senha", type: "password", fullWidth: true, margin: "normal", value: confirmPassword, onChange: (e) => setConfirmPassword(e.target.value), required: true }), _jsx(TextField, { label: "CPF", fullWidth: true, margin: "normal", value: cpf, onChange: (e) => setCpf(e.target.value), required: true }), _jsx(Button, { type: "submit", variant: "contained", color: "primary", fullWidth: true, sx: { mt: 2 }, children: "Registrar" })] })] }) })] }));
}
