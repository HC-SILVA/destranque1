import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "../components/Navbar";
import { AuthContext } from "../context/AuthContext";
import api, { getApiErrorMessage } from "../api/api";
import {
  Container,
  TextField,
  Button,
  Typography,
  Box,
  Paper
} from "@mui/material";

export default function Login() {
  const { setToken, setUserId, setRole, setUserName } = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await api.post("/auth/login", { email, password });
      setToken(res.data.token);
      setUserId(res.data.user.id);
      setRole(res.data.user.role);
      setUserName(res.data.user.name);
      alert("Login realizado com sucesso!");
      navigate("/posts");
    } catch (error) {
      alert(getApiErrorMessage(error, "Não foi possível fazer login. Verifique sua conexão e tente novamente."));
    }
  }

  return (
    <>
      <NavBar />
      <Container maxWidth="sm">
        <Paper elevation={3} sx={{ p: 4, mt: 6 }}>
        <Typography variant="h4" gutterBottom>
          Login
        </Typography>
        <Box component="form" onSubmit={handleSubmit}>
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
            required
          />
          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            sx={{ mt: 2 }}
          >
            Entrar
          </Button>
        </Box>
        </Paper>
      </Container>
    </>
  );
}
