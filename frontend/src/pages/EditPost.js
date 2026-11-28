import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/api";
export default function EditPost() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    useEffect(() => {
        async function fetchPost() {
            const res = await api.get(`/posts/${id}`);
            setTitle(res.data.title);
            setContent(res.data.content);
        }
        fetchPost();
    }, [id]);
    async function handleSubmit(e) {
        e.preventDefault();
        try {
            await api.put(`/posts/${id}`, { title, content });
            alert("Avaliação atualizada!");
            navigate("/posts");
        }
        catch {
            alert("Erro ao atualizar post.");
        }
    }
    return (_jsxs("form", { onSubmit: handleSubmit, children: [_jsx("h2", { children: "Editar avalia\u00E7\u00E3o" }), _jsx("input", { value: title, onChange: (e) => setTitle(e.target.value), required: true }), _jsx("textarea", { value: content, onChange: (e) => setContent(e.target.value), required: true }), _jsx("button", { type: "submit", children: "Salvar altera\u00E7\u00F5es" })] }));
}
