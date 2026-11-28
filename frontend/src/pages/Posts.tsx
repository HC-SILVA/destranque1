import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import { Button, Card, CardContent, Typography } from "@mui/material";
import { AuthContext } from "../context/AuthContext";
import { useContext } from "react";

interface Post {
  id: number;
  title: string;
  content: string;
  author: { id: number; name: string };
}

export default function Posts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const { role, userId, token } = useContext(AuthContext);

  async function fetchPosts() {
    try {
      const res = await api.get(`/posts?page=${page}`);
      setPosts(res.data);
    } catch {
      alert("Erro ao carregar posts.");
    }
  }

  useEffect(() => {
    let active = true;
    api.get(`/posts?page=${page}`)
      .then((res) => {
        if (active) setPosts(res.data);
      })
      .catch(() => {
        if (active) alert("Erro ao carregar avaliações.");
      });
    return () => {
      active = false;
    };
  }, [page]);

  async function handleDelete(id: number) {
    if (confirm("Deseja realmente excluir este post?")) {
      try {
        await api.delete(`/posts/${id}`);
        alert("Post excluído com sucesso!");
        fetchPosts();
      } catch {
        alert("Erro ao excluir post.");
      }
    }
  }

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        {role === "ADMIN" ? "Avaliações dos alunos" : "Avaliações da plataforma"}
      </Typography>
      {token && <Link to="/posts/new">
        <Button variant="contained" color="primary">Nova avaliação</Button>
      </Link>}
      {posts.length === 0 && <Typography sx={{ mt: 3 }}>Ainda não há avaliações publicadas.</Typography>}
      {posts.map((p) => (
        <Card key={p.id} sx={{ marginTop: 2 }}>
          <CardContent>
            <Typography variant="h6">{p.title}</Typography>
            <Typography variant="caption" color="text.secondary">Por: {p.author.name}</Typography>
            <Typography variant="body1">{p.content}</Typography>
            {p.author.id === userId && <>
              <Link to={`/posts/${p.id}/edit`}>
                <Button variant="outlined" sx={{ marginRight: 1 }}>Editar</Button>
              </Link>
              <Button variant="outlined" color="error" onClick={() => handleDelete(p.id)}>
                Excluir
              </Button>
            </>}
            {token && <Link to={`/comments/new/${p.id}`}>
              <Button variant="outlined" color="secondary" sx={{ marginLeft: 1 }}>
                Novo Comentário
              </Button>
            </Link>}
          </CardContent>
        </Card>
      ))}
      <div style={{ marginTop: "1rem" }}>
        <Button onClick={() => setPage(page - 1)} disabled={page === 1}>
          Página anterior
        </Button>
        <Button onClick={() => setPage(page + 1)}>Próxima página</Button>
      </div>
    </div>
  );
}
