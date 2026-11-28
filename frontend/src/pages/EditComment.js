import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/api";
export default function EditComment() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [content, setContent] = useState("");
    useEffect(() => {
        async function fetchComment() {
            const res = await api.get(`/comments/${id}`);
            setContent(res.data.content);
        }
        fetchComment();
    }, [id]);
    async function handleSubmit(e) {
        e.preventDefault();
        try {
            await api.put(`/comments/${id}`, { content });
            alert("Comentário atualizado!");
            navigate("/posts");
        }
        catch {
            alert("Erro ao atualizar comentário.");
        }
    }
    return (_jsxs("form", { onSubmit: handleSubmit, children: [_jsx("h2", { children: "Editar Coment\u00E1rio" }), _jsx("textarea", { value: content, onChange: (e) => setContent(e.target.value), required: true }), _jsx("button", { type: "submit", children: "Salvar altera\u00E7\u00F5es" })] }));
}
