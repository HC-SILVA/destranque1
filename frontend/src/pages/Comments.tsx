import { useCallback, useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import { AuthContext } from "../context/AuthContext";
import { Button, Card, CardContent, Container, Stack, Typography } from "@mui/material";

interface Comment {
  id: number;
  content: string;
  postId: number;
  userId: number;
  user: { name: string };
}

export default function Comments() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const { userId, token } = useContext(AuthContext);

  const fetchComments = useCallback(async (isCurrent: () => boolean = () => true) => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await api.get(`/comments?page=${page}`);
      if (isCurrent()) setComments(res.data);
    } catch {
      if (isCurrent()) {
        setLoadError(true);
        alert("Erro ao carregar comentários.");
      }
    } finally {
      if (isCurrent()) setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    let active = true;
    void fetchComments(() => active);
    return () => {
      active = false;
    };
  }, [fetchComments]);

  async function handleDelete(id: number) {
    if (confirm("Deseja realmente excluir este comentário?")) {
      try {
        await api.delete(`/comments/${id}`);
        alert("Comentário excluído!");
        fetchComments();
      } catch {
        alert("Erro ao excluir comentário.");
      }
    }
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>Respostas às avaliações</Typography>
      {token && <Button component={Link} to="/posts" variant="contained" sx={{ mb: 3 }}>Comentar uma avaliação</Button>}
      {loading && <Typography role="status" sx={{ mb: 2 }}>Carregando comentários...</Typography>}
      {!loading && loadError && <Typography color="error" sx={{ mb: 2 }}>Não foi possível carregar os comentários.</Typography>}
      {!loading && !loadError && comments.length === 0 && <Typography sx={{ mb: 2 }}>Ainda não há comentários.</Typography>}
      <Stack spacing={2}>
        {!loading && !loadError && comments.map((c) => (
          <Card key={c.id}>
            <CardContent>
              <Typography variant="body1">{c.content}</Typography>
              <Typography variant="caption" color="text.secondary">Avaliação #{c.postId} · Por: {c.user.name}</Typography>
              {c.userId === userId && <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
              <Link to={`/comments/${c.id}/edit`}>
                <Button variant="outlined">Editar</Button>
              </Link>
              <Button variant="outlined" color="error" onClick={() => handleDelete(c.id)}>Excluir</Button>
              </Stack>}
            </CardContent>
          </Card>
        ))}
      </Stack>
      <Stack direction="row" spacing={1} sx={{ mt: 3 }}>
        <Button onClick={() => setPage(page - 1)} disabled={page === 1}>
          Página anterior
        </Button>
        <Button onClick={() => setPage(page + 1)}>Próxima página</Button>
      </Stack>
    </Container>
  );
}
