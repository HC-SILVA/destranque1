import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../api/api";
import { Container, Typography, Paper, Button, Box } from "@mui/material";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
export default function Profile() {
    const { userName, userId, token, setToken, setUserId, setUserName } = useContext(AuthContext);
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    // Carregar dados do usuário ao abrir a página
    useEffect(() => {
        async function fetchUser() {
            try {
                const res = await api.get("/users/me", {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setEmail(res.data.email);
            }
            catch {
                console.error("Erro ao carregar dados do usuário");
            }
        }
        if (token)
            fetchUser();
    }, [token]);
    async function handleDeleteAccount() {
        if (!userId || !confirm("Deseja excluir sua conta?"))
            return;
        try {
            await api.delete(`/users/${userId}`);
            setToken(null);
            setUserId(null);
            setUserName(null);
            navigate("/login");
        }
        catch {
            alert("Não foi possível excluir a conta.");
        }
    }
    return (_jsx(Container, { maxWidth: "sm", children: _jsxs(Paper, { elevation: 3, sx: { p: 4, mt: 6 }, children: [_jsx(Typography, { variant: "h4", gutterBottom: true, children: "Perfil do Usu\u00E1rio" }), _jsxs(Typography, { variant: "body1", gutterBottom: true, children: [_jsx("strong", { children: "Nome:" }), " ", userName] }), _jsxs(Typography, { variant: "body1", gutterBottom: true, children: [_jsx("strong", { children: "Email:" }), " ", email] }), _jsx(Box, { sx: { mt: 3 }, children: _jsx(Button, { variant: "outlined", color: "secondary", component: Link, to: "/profile/edit", fullWidth: true, children: "Editar Perfil" }) }), _jsx(Button, { color: "error", onClick: handleDeleteAccount, sx: { mt: 2 }, fullWidth: true, children: "Excluir minha conta" })] }) }));
}
