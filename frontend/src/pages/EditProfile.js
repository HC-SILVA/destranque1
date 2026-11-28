import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../api/api";
import { validarCPF, validarSenha } from "../utils/validators";
import { Container, Typography, Paper, TextField, Button, Box } from "@mui/material";
export default function EditProfile() {
    const { token, userName, setUserName } = useContext(AuthContext);
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [name, setName] = useState(userName || "");
    const [cpf, setCpf] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    // Carregar dados atuais do usuário
    useEffect(() => {
        async function fetchUser() {
            try {
                const res = await api.get("/users/me", {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setEmail(res.data.email);
                setName(res.data.name);
                setCpf(res.data.cpf);
            }
            catch {
                console.error("Erro ao carregar dados do usuário");
            }
        }
        if (token)
            fetchUser();
    }, [token]);
    async function handleUpdate(e) {
        e.preventDefault();
        if (password !== confirmPassword) {
            alert("As senhas não conferem.");
            return;
        }
        if (!validarSenha(password) || !validarCPF(cpf)) {
            alert("Confira a força da senha e o CPF informado.");
            return;
        }
        try {
            const res = await api.put("/users/me", { name, password, cpf }, { headers: { Authorization: `Bearer ${token}` } });
            // Atualiza nome no contexto
            setUserName(res.data.name);
            alert("Perfil atualizado com sucesso!");
            navigate("/posts");
        }
        catch {
            alert("Erro ao atualizar perfil.");
        }
    }
    return (_jsx(Container, { maxWidth: "sm", children: _jsxs(Paper, { elevation: 3, sx: { p: 4, mt: 6 }, children: [_jsx(Typography, { variant: "h4", gutterBottom: true, children: "Editar Perfil" }), _jsxs(Box, { component: "form", onSubmit: handleUpdate, children: [_jsx(TextField, { label: "Nome", fullWidth: true, margin: "normal", value: name, onChange: (e) => setName(e.target.value), required: true }), _jsx(TextField, { label: "Email", type: "email", fullWidth: true, margin: "normal", value: email, slotProps: { input: { readOnly: true } } }), _jsx(TextField, { label: "CPF", fullWidth: true, margin: "normal", value: cpf, onChange: (e) => setCpf(e.target.value), required: true }), _jsx(TextField, { label: "Nova senha", type: "password", fullWidth: true, margin: "normal", value: password, onChange: (e) => setPassword(e.target.value), required: true }), _jsx(TextField, { label: "Confirmar nova senha", type: "password", fullWidth: true, margin: "normal", value: confirmPassword, onChange: (e) => setConfirmPassword(e.target.value), required: true }), _jsx(Button, { type: "submit", variant: "contained", color: "primary", fullWidth: true, sx: { mt: 2 }, children: "Salvar Altera\u00E7\u00F5es" })] })] }) }));
}
