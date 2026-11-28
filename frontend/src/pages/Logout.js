import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { Navigate } from "react-router-dom";
import { Container, Typography, Paper } from "@mui/material";
export default function Logout() {
    const { setToken, setUserId, setRole, setUserName } = useContext(AuthContext);
    const [done, setDone] = useState(false);
    useEffect(() => {
        // Limpa token e nome do usuário
        setToken(null);
        setUserId(null);
        setRole(null);
        setUserName(null);
        // Mostra mensagem por 2 segundos antes de redirecionar
        const timer = setTimeout(() => setDone(true), 2000);
        return () => clearTimeout(timer);
    }, [setToken, setUserName]);
    if (done) {
        return _jsx(Navigate, { to: "/login" });
    }
    return (_jsx(Container, { maxWidth: "sm", children: _jsxs(Paper, { elevation: 3, sx: { p: 4, mt: 6, textAlign: "center" }, children: [_jsx(Typography, { variant: "h5", gutterBottom: true, children: "Voc\u00EA saiu com sucesso!" }), _jsx(Typography, { variant: "body1", children: "Redirecionando para a tela de login..." })] }) }));
}
