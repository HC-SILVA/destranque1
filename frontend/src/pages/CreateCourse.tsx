import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Container, MenuItem, Paper, TextField, Typography } from "@mui/material";
import api from "../api/api";

const cover = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80";

export default function CreateCourse() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: "", description: "", imageUrl: cover, category: "Tecnologia", level: "Iniciante", duration: "", lessonTitle: "", lessonContent: "", videoUrl: "" });
  const update = (field: string, value: string) => setForm((current) => ({ ...current, [field]: value }));

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    try {
      await api.post("/courses", {
        title: form.title, description: form.description, imageUrl: form.imageUrl, category: form.category, level: form.level, duration: Number(form.duration),
        lessons: [{ title: form.lessonTitle, content: form.lessonContent, videoUrl: form.videoUrl, position: 1 }]
      });
      alert("Curso criado com sucesso!");
      navigate("/courses");
    } catch {
      alert("Erro ao criar curso.");
    }
  }

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>Novo curso</Typography>
        <form onSubmit={handleSubmit}>
          <TextField label="Título" fullWidth required margin="normal" value={form.title} onChange={(e) => update("title", e.target.value)} />
          <TextField label="Descrição" fullWidth required multiline rows={3} margin="normal" value={form.description} onChange={(e) => update("description", e.target.value)} />
          <TextField label="URL da imagem de capa" fullWidth required margin="normal" value={form.imageUrl} onChange={(e) => update("imageUrl", e.target.value)} />
          <TextField label="Categoria" fullWidth required margin="normal" value={form.category} onChange={(e) => update("category", e.target.value)} />
          <TextField select label="Nível" fullWidth margin="normal" value={form.level} onChange={(e) => update("level", e.target.value)}><MenuItem value="Iniciante">Iniciante</MenuItem><MenuItem value="Intermediário">Intermediário</MenuItem><MenuItem value="Avançado">Avançado</MenuItem></TextField>
          <TextField label="Duração em horas" type="number" fullWidth required margin="normal" value={form.duration} onChange={(e) => update("duration", e.target.value)} />
          <Typography variant="h6" sx={{ mt: 3 }}>Primeira aula visual</Typography>
          <TextField label="Título da aula" fullWidth required margin="normal" value={form.lessonTitle} onChange={(e) => update("lessonTitle", e.target.value)} />
          <TextField label="Conteúdo da aula" fullWidth required multiline rows={3} margin="normal" value={form.lessonContent} onChange={(e) => update("lessonContent", e.target.value)} />
          <TextField label="URL do vídeo" fullWidth margin="normal" value={form.videoUrl} onChange={(e) => update("videoUrl", e.target.value)} />
          <Button type="submit" variant="contained" fullWidth sx={{ mt: 3 }}>Publicar curso</Button>
        </form>
      </Paper>
    </Container>
  );
}
