import { Box, Button, Card, CardContent, Container, Stack, Typography } from "@mui/material";
import SchoolIcon from "@mui/icons-material/School";
import RateReviewIcon from "@mui/icons-material/RateReview";
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f4f7fb" }}>
      <Box sx={{ bgcolor: "#1976d2", color: "white", py: 2 }}>
        <Container sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>Destranque1</Typography>
          <Stack direction="row" spacing={1}>
            <Button component={Link} to="/login" color="inherit">Entrar</Button>
            <Button component={Link} to="/register" variant="contained" sx={{ bgcolor: "white", color: "#1976d2", '&:hover': { bgcolor: "#e3f2fd" } }}>Criar conta</Button>
          </Stack>
        </Container>
      </Box>
      <Container sx={{ py: { xs: 7, md: 12 } }}>
        <Box sx={{ maxWidth: 760 }}>
          <Typography variant="overline" color="primary" sx={{ fontWeight: 700 }}>Aprendizado que sai do papel</Typography>
          <Typography variant="h1" sx={{ fontSize: { xs: "3rem", md: "5rem" }, fontWeight: 800, lineHeight: 1.05, mt: 1, mb: 3 }}>
            Desbloqueie seu próximo passo.
          </Typography>
          <Typography variant="h5" color="text.secondary" sx={{ maxWidth: 650, mb: 4 }}>
            Cursos visuais, avaliações da comunidade e uma experiência simples para você aprender no seu ritmo.
          </Typography>
          <Button component={Link} to="/login" variant="contained" size="large" sx={{ px: 4, py: 1.5 }}>Começar agora</Button>
        </Box>
        <Stack direction={{ xs: "column", md: "row" }} spacing={3} sx={{ mt: 9 }}>
          <Card sx={{ flex: 1 }}><CardContent sx={{ p: 3 }}><SchoolIcon color="primary" sx={{ fontSize: 40, mb: 1 }} /><Typography variant="h5">Cursos visuais</Typography><Typography color="text.secondary">Conteúdos organizados para transformar curiosidade em prática.</Typography></CardContent></Card>
          <Card sx={{ flex: 1 }}><CardContent sx={{ p: 3 }}><RateReviewIcon color="primary" sx={{ fontSize: 40, mb: 1 }} /><Typography variant="h5">Avaliações reais</Typography><Typography color="text.secondary">Compartilhe sua experiência e acompanhe as respostas da plataforma.</Typography></CardContent></Card>
        </Stack>
      </Container>
    </Box>
  );
}
