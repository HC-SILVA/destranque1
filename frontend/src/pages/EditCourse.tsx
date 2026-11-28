import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, Container, Paper, TextField, Typography } from "@mui/material";
import api from "../api/api";
import { AuthContext } from "../context/AuthContext";
import { useContext } from "react";

interface CourseForm {
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  level: string;
  duration: string;
}

export default function EditCourse() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { role } = useContext(AuthContext);
  const [form, setForm] = useState<CourseForm>({ title: "", description: "", imageUrl: "", category: "", level: "", duration: "" });

  useEffect(() => {
    if (role !== "ADMIN") {
      navigate(`/courses/${id}`);
      return;
    }
    api.get(`/courses/${id}`).then((response) => setForm({
      title: response.data.title,
      description: response.data.description,
      imageUrl: response.data.imageUrl,
      category: response.data.category,
      level: response.data.level,
      duration: String(response.data.duration)
    })).catch(() => alert("Erro ao carregar curso."));
  }, [id, navigate, role]);

  const update = (field: keyof CourseForm, value: string) => setForm((current) => ({ ...current, [field]: value }));

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    try {
      await api.put(`/courses/${id}`, { ...form, duration: Number(form.duration) });
      alert("Curso atualizado com sucesso!");
      navigate("/courses");
    } catch {
      alert("Erro ao atualizar curso.");
    }
  }

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>Editar curso</Typography>
        <form onSubmit={handleSubmit}>
          <TextField label="Título" fullWidth required margin="normal" value={form.title} onChange={(e) => update("title", e.target.value)} />
          <TextField label="Descrição" fullWidth required multiline rows={3} margin="normal" value={form.description} onChange={(e) => update("description", e.target.value)} />
          <TextField label="URL da imagem de capa" fullWidth required margin="normal" value={form.imageUrl} onChange={(e) => update("imageUrl", e.target.value)} />
          <TextField label="Categoria" fullWidth required margin="normal" value={form.category} onChange={(e) => update("category", e.target.value)} />
          <TextField label="Nível" fullWidth required margin="normal" value={form.level} onChange={(e) => update("level", e.target.value)} />
          <TextField label="Duração em horas" type="number" fullWidth required margin="normal" value={form.duration} onChange={(e) => update("duration", e.target.value)} />
          <Button type="submit" variant="contained" fullWidth sx={{ mt: 3 }}>Salvar alterações</Button>
        </form>
      </Paper>
    </Container>
  );
}
