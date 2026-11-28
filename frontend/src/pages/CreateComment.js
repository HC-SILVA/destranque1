import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/api";
export default function CreateComment() {
    const { postId } = useParams();
    const navigate = useNavigate();
    const [content, setContent] = useState("");
    async function handleSubmit(e) {
        e.preventDefault();
        try {
            await api.post("/comments", { content, postId: Number(postId) });
            alert("Comentário criado!");
            navigate("/comments");
        }
        catch {
            alert("Erro ao criar comentário.");
        }
    }
    return (_jsxs("form", { onSubmit: handleSubmit, children: [_jsxs("h2", { children: ["Novo Coment\u00E1rio para Post #", postId] }), _jsx("textarea", { placeholder: "Escreva seu coment\u00E1rio...", value: content, onChange: (e) => setContent(e.target.value), required: true }), _jsx("button", { type: "submit", children: "Enviar" })] }));
}
