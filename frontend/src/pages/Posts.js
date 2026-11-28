import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import { Button, Card, CardContent, Typography } from "@mui/material";
import { AuthContext } from "../context/AuthContext";
import { useContext } from "react";
export default function Posts() {
    const [posts, setPosts] = useState([]);
    const [page, setPage] = useState(1);
    const { role, userId } = useContext(AuthContext);
    async function fetchPosts() {
        try {
            const res = await api.get(`/posts?page=${page}`);
            setPosts(res.data);
        }
        catch {
            alert("Erro ao carregar posts.");
        }
    }
    useEffect(() => {
        let active = true;
        api.get(`/posts?page=${page}`)
            .then((res) => {
            if (active)
                setPosts(res.data);
        })
            .catch(() => {
            if (active)
                alert("Erro ao carregar avaliações.");
        });
        return () => {
            active = false;
        };
    }, [page]);
    async function handleDelete(id) {
        if (confirm("Deseja realmente excluir este post?")) {
            try {
                await api.delete(`/posts/${id}`);
                alert("Post excluído com sucesso!");
                fetchPosts();
            }
            catch {
                alert("Erro ao excluir post.");
            }
        }
    }
    return (_jsxs("div", { children: [_jsx(Typography, { variant: "h4", gutterBottom: true, children: role === "ADMIN" ? "Avaliações dos alunos" : "Avaliações da plataforma" }), _jsx(Link, { to: "/posts/new", children: _jsx(Button, { variant: "contained", color: "primary", children: "Nova avalia\u00E7\u00E3o" }) }), posts.map((p) => (_jsx(Card, { sx: { marginTop: 2 }, children: _jsxs(CardContent, { children: [_jsx(Typography, { variant: "h6", children: p.title }), _jsxs(Typography, { variant: "caption", color: "text.secondary", children: ["Por: ", p.author.name] }), _jsx(Typography, { variant: "body1", children: p.content }), p.author.id === userId && _jsxs(_Fragment, { children: [_jsx(Link, { to: `/posts/${p.id}/edit`, children: _jsx(Button, { variant: "outlined", sx: { marginRight: 1 }, children: "Editar" }) }), _jsx(Button, { variant: "outlined", color: "error", onClick: () => handleDelete(p.id), children: "Excluir" })] }), _jsx(Link, { to: `/comments/new/${p.id}`, children: _jsx(Button, { variant: "outlined", color: "secondary", sx: { marginLeft: 1 }, children: "Novo Coment\u00E1rio" }) })] }) }, p.id))), _jsxs("div", { style: { marginTop: "1rem" }, children: [_jsx(Button, { onClick: () => setPage(page - 1), disabled: page === 1, children: "P\u00E1gina anterior" }), _jsx(Button, { onClick: () => setPage(page + 1), children: "Pr\u00F3xima p\u00E1gina" })] })] }));
}
