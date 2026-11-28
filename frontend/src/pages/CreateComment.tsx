import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/api";

export default function CreateComment() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const [content, setContent] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post("/comments", { content, postId: Number(postId) });
      alert("Comentário criado!");
      navigate("/comments");
    } catch {
      alert("Erro ao criar comentário.");
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Novo Comentário para Post #{postId}</h2>
      <textarea
        placeholder="Escreva seu comentário..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        required
      />
      <button type="submit">Enviar</button>
    </form>
  );
}
