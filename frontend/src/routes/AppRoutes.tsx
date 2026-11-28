import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

// Páginas
import Login from "../pages/Login";
import Register from "../pages/Register";
import Posts from "../pages/Posts";
import Comments from "../pages/Comments";
import CreatePost from "../pages/CreatePost";
import EditPost from "../pages/EditPost";
import CreateComment from "../pages/CreateComment";
import EditComment from "../pages/EditComment";
import Logout from "../pages/Logout";
import Profile from "../pages/Profile";
import EditProfile from "../pages/EditProfile";
import Home from "../pages/Home";
import Courses from "../pages/Courses";
import CourseDetails from "../pages/CourseDetails";
import CreateCourse from "../pages/CreateCourse";
import EditCourse from "../pages/EditCourse";

// Componentes
import NavBar from "../components/Navbar";

// 🔹 Componente para proteger rotas privadas
function PrivateRoute({ children }: { children: JSX.Element }) {
  const { token } = useContext(AuthContext);
  return token ? (
    <>
      <NavBar />
      {children}
    </>
  ) : (
    <Navigate to="/login" />
  );
}

function PublicPage({ children }: { children: JSX.Element }) {
  return (
    <>
      <NavBar />
      {children}
    </>
  );
}

function AdminRoute({ children }: { children: JSX.Element }) {
  const { token, role } = useContext(AuthContext);
  if (!token) return <Navigate to="/login" />;
  return role === "ADMIN" ? children : <Navigate to="/courses" />;
}

export default function AppRoutes() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        {/* Rotas públicas */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/logout" element={<Logout />} />

        {/* Rotas privadas */}
        <Route path="/posts" element={<PublicPage><Posts /></PublicPage>} />
        <Route path="/posts/new" element={<PrivateRoute><CreatePost /></PrivateRoute>} />
        <Route path="/posts/:id/edit" element={<PrivateRoute><EditPost /></PrivateRoute>} />

        <Route path="/courses" element={<PublicPage><Courses /></PublicPage>} />
        <Route path="/courses/new" element={<AdminRoute><CreateCourse /></AdminRoute>} />
        <Route path="/courses/:id" element={<PublicPage><CourseDetails /></PublicPage>} />
        <Route path="/courses/:id/edit" element={<AdminRoute><EditCourse /></AdminRoute>} />

        <Route path="/comments" element={<PublicPage><Comments /></PublicPage>} />
        <Route path="/comments/new/:postId" element={<PrivateRoute><CreateComment /></PrivateRoute>} />
        <Route path="/comments/:id/edit" element={<PrivateRoute><EditComment /></PrivateRoute>} />

        <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
        <Route path="/profile/edit" element={<PrivateRoute><EditProfile /></PrivateRoute>} />

        {/* Redirecionamento padrão */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}
