import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../api/api";
import { validarCPF, validarSenha } from "../utils/validators";
import {
  Container,
  Typography,
  Paper,
  TextField,
  Button,
  Box
} from "@mui/material";

export default function EditProfile() {
  const { token, userName, setUserName } = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [name, setName] = useState(userName || "");
  const [cpf, setCpf] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Carregar dados atuais do usuário
  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await api.get("/users/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setEmail(res.data.email);
        setName(res.data.name);
        setCpf(res.data.cpf);
      } catch {
        console.error("Erro ao carregar dados do usuário");
      }
    }
    if (token) fetchUser();
  }, [token]);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert("As senhas não conferem.");
      return;
    }
    if (!validarSenha(password) || !validarCPF(cpf)) {
      alert("Confira a força da senha e o CPF informado.");
      return;
    }
    try {
      const res = await api.put(
        "/users/me",
        { name, password, cpf },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Atualiza nome no contexto
      setUserName(res.data.name);

      alert("Perfil atualizado com sucesso!");
      navigate("/posts");
    } catch {
      alert("Erro ao atualizar perfil.");
    }
  }

  return (
    <Container maxWidth="sm">
      <Paper elevation={3} sx={{ p: 4, mt: 6 }}>
        <Typography variant="h4" gutterBottom>
          Editar Perfil
        </Typography>
        <Box component="form" onSubmit={handleUpdate}>
          <TextField
            label="Nome"
            fullWidth
            margin="normal"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <TextField
            label="Email"
            type="email"
            fullWidth
            margin="normal"
            value={email}
            slotProps={{ input: { readOnly: true } }}
          />
          <TextField
            label="CPF"
            fullWidth
            margin="normal"
            value={cpf}
            onChange={(e) => setCpf(e.target.value)}
            required
          />
          <TextField
            label="Nova senha"
            type="password"
            fullWidth
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <TextField
            label="Confirmar nova senha"
            type="password"
            fullWidth
            margin="normal"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            sx={{ mt: 2 }}
          >
            Salvar Alterações
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}
