import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Box, Button, Card, CardContent, CardMedia, Chip, Container, Typography } from "@mui/material";
import api from "../api/api";
import { AuthContext } from "../context/AuthContext";
import { useContext } from "react";

interface Course {
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  level: string;
  duration: number;
  lessons: { id: number; title: string; content: string; videoUrl: string; position: number }[];
}

export default function CourseDetails() {
  const { id } = useParams();
  const [course, setCourse] = useState<Course | null>(null);
  const [enrolled, setEnrolled] = useState(false);
  const { role, token } = useContext(AuthContext);

  useEffect(() => {
    api.get(`/courses/${id}`).then((courseResponse) => {
      setCourse(courseResponse.data);
      if (token && role === "USER") {
        return api.get(`/courses/${id}/enrollment`).then((enrollmentResponse) => {
          setEnrolled(enrollmentResponse.data.enrolled);
        });
      }
      setEnrolled(false);
      return undefined;
    }).catch(() => alert("Erro ao carregar curso."));
  }, [id, role, token]);

  async function handleEnroll() {
    try {
      await api.post(`/courses/${id}/enroll`);
      setEnrolled(true);
      alert("Matrícula realizada com sucesso!");
    } catch (error: any) {
      alert(error?.response?.data?.error || "Erro ao realizar matrícula.");
    }
  }

  if (!course) return <Container sx={{ py: 6 }}><Typography>Carregando curso...</Typography></Container>;

  return (
    <Container sx={{ py: 4 }}>
      <Card sx={{ mb: 4, overflow: "hidden" }}>
        <CardMedia component="img" height="300" image={course.imageUrl} alt={course.title} />
        <CardContent sx={{ p: 4 }}>
          <Chip label={course.category} color="primary" sx={{ mb: 2 }} />
          <Typography variant="h2" gutterBottom>{course.title}</Typography>
          <Typography variant="h6" color="text.secondary">{course.description}</Typography>
          <Typography sx={{ mt: 2 }}>{course.level} · {course.duration} horas · {course.lessons.length} aulas</Typography>
          {role === "USER" && (
            <Button variant="contained" disabled={enrolled} onClick={handleEnroll} sx={{ mt: 3 }}>
              {enrolled ? "Matrícula realizada" : "Matricular-se"}
            </Button>
          )}
          {!token && <Button component={Link} to="/login" variant="outlined" sx={{ mt: 3 }}>Entre para se matricular</Button>}
        </CardContent>
      </Card>
      <Typography variant="h4" gutterBottom>Conteúdo do curso</Typography>
      {course.lessons.map((lesson) => (
        <Card key={lesson.id} sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h5">{lesson.position}. {lesson.title}</Typography>
            <Typography sx={{ my: 2 }}>{lesson.content}</Typography>
            {lesson.videoUrl && <Box component="video" controls width="100%" src={lesson.videoUrl} sx={{ maxHeight: 420, bgcolor: "#111" }} />}
          </CardContent>
        </Card>
      ))}
    </Container>
  );
}
