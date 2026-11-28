import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import { AuthContext } from "../context/AuthContext";
import { useContext } from "react";
import { Button, Card, CardContent, Container, Stack, Typography } from "@mui/material";
export default function Comments() {
    const [comments, setComments] = useState([]);
    const [page, setPage] = useState(1);
    const { userId } = useContext(AuthContext);
    async function fetchComments() {
        try {
            const res = await api.get(`/comments?page=${page}`);
            setComments(res.data);
        }
        catch {
            alert("Erro ao carregar comentários.");
        }
    }
    useEffect(() => {
        fetchComments();
    }, [page]);
    async function handleDelete(id) {
        if (confirm("Deseja realmente excluir este comentário?")) {
            try {
                await api.delete(`/comments/${id}`);
                alert("Comentário excluído!");
                fetchComments();
            }
            catch {
                alert("Erro ao excluir comentário.");
            }
        }
    }
    return (_jsxs(Container, { maxWidth: "md", sx: { py: 4 }, children: [_jsx(Typography, { variant: "h4", gutterBottom: true, children: "Respostas \u00E0s avalia\u00E7\u00F5es" }), _jsx(Button, { component: Link, to: "/comments/new/1", variant: "contained", sx: { mb: 3 }, children: "Novo coment\u00E1rio" }), _jsx(Stack, { spacing: 2, children: comments.map((c) => (_jsx(Card, { children: _jsxs(CardContent, { children: [_jsx(Typography, { variant: "body1", children: c.content }), _jsxs(Typography, { variant: "caption", color: "text.secondary", children: ["Avalia\u00E7\u00E3o #", c.postId, " \u00B7 Por: ", c.user.name] }), c.userId === userId && _jsxs(Stack, { direction: "row", spacing: 1, sx: { mt: 2 }, children: [_jsx(Link, { to: `/comments/${c.id}/edit`, children: _jsx(Button, { variant: "outlined", children: "Editar" }) }), _jsx(Button, { variant: "outlined", color: "error", onClick: () => handleDelete(c.id), children: "Excluir" })] })] }) }, c.id))) }), _jsxs(Stack, { direction: "row", spacing: 1, sx: { mt: 3 }, children: [_jsx(Button, { onClick: () => setPage(page - 1), disabled: page === 1, children: "P\u00E1gina anterior" }), _jsx(Button, { onClick: () => setPage(page + 1), children: "Pr\u00F3xima p\u00E1gina" })] })] }));
}
