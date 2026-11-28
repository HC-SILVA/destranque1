import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const Login = lazy(() => import("../pages/Login"));
const Register = lazy(() => import("../pages/Register"));
const Posts = lazy(() => import("../pages/Posts"));
const Comments = lazy(() => import("../pages/Comments"));
const CreatePost = lazy(() => import("../pages/CreatePost"));
const EditPost = lazy(() => import("../pages/EditPost"));
const CreateComment = lazy(() => import("../pages/CreateComment"));
const EditComment = lazy(() => import("../pages/EditComment"));
const Logout = lazy(() => import("../pages/Logout"));
const Profile = lazy(() => import("../pages/Profile"));
const EditProfile = lazy(() => import("../pages/EditProfile"));
const Home = lazy(() => import("../pages/Home"));
const Courses = lazy(() => import("../pages/Courses"));
const CourseDetails = lazy(() => import("../pages/CourseDetails"));
const CreateCourse = lazy(() => import("../pages/CreateCourse"));
const EditCourse = lazy(() => import("../pages/EditCourse"));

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
      <Suspense fallback={<div role="status">Carregando página...</div>}>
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
      </Suspense>
    </Router>
  );
}
