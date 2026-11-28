import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "../components/Navbar";
import { validarCPF, validarEmail, validarSenha } from "../utils/validators";
import api, { getApiErrorMessage } from "../api/api";
import {
  Container,
  TextField,
  Button,
  Typography,
  Box,
  Paper
} from "@mui/material";

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [cpf, setCpf] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert("As senhas não conferem.");
      return;
    }
    if (!validarEmail(email) || !validarSenha(password) || !validarCPF(cpf)) {
      alert("Confira o e-mail, a senha e o CPF informados.");
      return;
    }
    try {
      await api.post("/auth/register", { name, email, password, cpf });

      alert("Cadastro realizado com sucesso!");
      navigate("/login");
    } catch (error) {
      alert(getApiErrorMessage(error, "Não foi possível criar a conta. Verifique sua conexão e tente novamente."));
    }
  }

  return (
    <>
      <NavBar />
      <Container maxWidth="sm">
        <Paper elevation={3} sx={{ p: 4, mt: 6 }}>
        <Typography variant="h4" gutterBottom>
          Cadastro
        </Typography>
        <Box component="form" onSubmit={handleSubmit}>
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
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <TextField
            label="Senha"
            type="password"
            fullWidth
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            helperText="Use pelo menos 8 caracteres, incluindo letras e números. Símbolos também são aceitos."
            required
          />
          <TextField
            label="Confirmar senha"
            type="password"
            fullWidth
            margin="normal"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <TextField
            label="CPF"
            fullWidth
            margin="normal"
            value={cpf}
            onChange={(e) => setCpf(e.target.value)}
            helperText="Informe um CPF válido; pontos e traço são opcionais."
            required
          />
          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            sx={{ mt: 2 }}
          >
            Registrar
          </Button>
        </Box>
        </Paper>
      </Container>
    </>
  );
}
