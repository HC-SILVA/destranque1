import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../api/api";
import {
  Container,
  Typography,
  Paper,
  TextField,
  Button,
  Box
} from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function CreatePost() {
  const { token } = useContext(AuthContext);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post(
        "/posts",
        { title, content },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Avaliação criada com sucesso!");
      navigate("/posts");
    } catch {
      alert("Erro ao criar post.");
    }
  }

  return (
    <Container maxWidth="sm">
      <Paper elevation={3} sx={{ p: 4, mt: 6 }}>
        <Typography variant="h4" gutterBottom>
          Nova avaliação
        </Typography>
        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            label="Título da avaliação"
            fullWidth
            margin="normal"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <TextField
            label="Conteúdo da avaliação"
            fullWidth
            margin="normal"
            multiline
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            sx={{ mt: 2 }}
          >
            Publicar avaliação
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}
