import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../api/api";
import {
  Container,
  Typography,
  Paper,
  Button,
  Box
} from "@mui/material";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

export default function Profile() {
  const { userName, userId, token, setToken, setUserId, setUserName } = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");

  // Carregar dados do usuário ao abrir a página
  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await api.get("/users/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setEmail(res.data.email);
      } catch {
        console.error("Erro ao carregar dados do usuário");
      }
    }
    if (token) fetchUser();
  }, [token]);

  async function handleDeleteAccount() {
    if (!userId || !confirm("Deseja excluir sua conta?")) return;
    try {
      await api.delete(`/users/${userId}`);
      setToken(null);
      setUserId(null);
      setUserName(null);
      navigate("/login");
    } catch {
      alert("Não foi possível excluir a conta.");
    }
  }

  return (
    <Container maxWidth="sm">
      <Paper elevation={3} sx={{ p: 4, mt: 6 }}>
        <Typography variant="h4" gutterBottom>
          Perfil do Usuário
        </Typography>
        <Typography variant="body1" gutterBottom>
          <strong>Nome:</strong> {userName}
        </Typography>
        <Typography variant="body1" gutterBottom>
          <strong>Email:</strong> {email}
        </Typography>

        {/* Botão para editar perfil */}
        <Box sx={{ mt: 3 }}>
          <Button
            variant="outlined"
            color="secondary"
            component={Link}
            to="/profile/edit"
            fullWidth
          >
            Editar Perfil
          </Button>
        </Box>
        <Button color="error" onClick={handleDeleteAccount} sx={{ mt: 2 }} fullWidth>
          Excluir minha conta
        </Button>

      </Paper>
    </Container>
  );
}
