import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Box, Button, Card, CardContent, CardMedia, Chip, Typography } from "@mui/material";
import api from "../api/api";
import { AuthContext } from "../context/AuthContext";
import { useContext } from "react";

interface Course {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  level: string;
  duration: number;
  lessons: { id: number }[];
}

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const { role } = useContext(AuthContext);

  useEffect(() => {
    api.get("/courses?page=1").then((response) => setCourses(response.data)).catch(() => alert("Erro ao carregar cursos."));
  }, []);

  return (
    <main style={{ padding: "2rem", maxWidth: 1200, margin: "0 auto" }}>
      <Typography variant="h3" gutterBottom>Explore cursos</Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>Aprenda no seu ritmo com conteúdos visuais e aulas práticas.</Typography>
      {role === "ADMIN" && <Button component={Link} to="/courses/new" variant="contained" sx={{ my: 2 }}>Criar curso</Button>}
      {courses.length === 0 && <Typography sx={{ mt: 3 }}>Ainda não há cursos publicados.</Typography>}
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 3 }}>
        {courses.map((course) => (
          <Box key={course.id}>
            <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
              <CardMedia component="img" height="190" image={course.imageUrl} alt={course.title} />
              <CardContent sx={{ flexGrow: 1 }}>
                <Chip label={course.category} size="small" color="primary" sx={{ mb: 1 }} />
                <Typography variant="h5" gutterBottom>{course.title}</Typography>
                <Typography color="text.secondary" sx={{ mb: 2 }}>{course.description}</Typography>
                <Typography variant="body2">{course.level} · {course.duration}h · {course.lessons.length} aulas</Typography>
                <Button component={Link} to={`/courses/${course.id}`} variant="outlined" sx={{ mt: 2 }}>Ver curso</Button>
                {role === "ADMIN" && <Button component={Link} to={`/courses/${course.id}/edit`} variant="text" sx={{ mt: 2, ml: 1 }}>Editar curso</Button>}
              </CardContent>
            </Card>
          </Box>
        ))}
      </Box>
    </main>
  );
}
