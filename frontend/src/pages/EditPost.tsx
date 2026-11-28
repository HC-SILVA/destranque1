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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.put(`/posts/${id}`, { title, content });
      alert("Avaliação atualizada!");
      navigate("/posts");
    } catch {
      alert("Erro ao atualizar post.");
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Editar avaliação</h2>
      <input value={title} onChange={(e) => setTitle(e.target.value)} required />
      <textarea value={content} onChange={(e) => setContent(e.target.value)} required />
      <button type="submit">Salvar alterações</button>
    </form>
  );
}
