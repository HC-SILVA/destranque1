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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.put(`/comments/${id}`, { content });
      alert("Comentário atualizado!");
      navigate("/posts");
    } catch {
      alert("Erro ao atualizar comentário.");
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Editar Comentário</h2>
      <textarea value={content} onChange={(e) => setContent(e.target.value)} required />
      <button type="submit">Salvar alterações</button>
    </form>
  );
}
