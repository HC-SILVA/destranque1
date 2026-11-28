import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { Navigate } from "react-router-dom";
import { Container, Typography, Paper } from "@mui/material";

export default function Logout() {
  const { setToken, setUserId, setRole, setUserName } = useContext(AuthContext);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Limpa token e nome do usuário
    setToken(null);
    setUserId(null);
    setRole(null);
    setUserName(null);

    // Mostra mensagem por 2 segundos antes de redirecionar
    const timer = setTimeout(() => setDone(true), 2000);
    return () => clearTimeout(timer);
  }, [setToken, setUserName]);

  if (done) {
    return <Navigate to="/login" />;
  }

  return (
    <Container maxWidth="sm">
      <Paper elevation={3} sx={{ p: 4, mt: 6, textAlign: "center" }}>
        <Typography variant="h5" gutterBottom>
          Você saiu com sucesso!
        </Typography>
        <Typography variant="body1">
          Redirecionando para a tela de login...
        </Typography>
      </Paper>
    </Container>
  );
}
