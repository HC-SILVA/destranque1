import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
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
function PrivateRoute({ children }) {
    const { token } = useContext(AuthContext);
    return token ? (_jsxs(_Fragment, { children: [_jsx(NavBar, {}), children] })) : (_jsx(Navigate, { to: "/login" }));
}
export default function AppRoutes() {
    return (_jsx(Router, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(Home, {}) }), _jsx(Route, { path: "/login", element: _jsx(Login, {}) }), _jsx(Route, { path: "/register", element: _jsx(Register, {}) }), _jsx(Route, { path: "/logout", element: _jsx(Logout, {}) }), _jsx(Route, { path: "/posts", element: _jsx(PrivateRoute, { children: _jsx(Posts, {}) }) }), _jsx(Route, { path: "/posts/new", element: _jsx(PrivateRoute, { children: _jsx(CreatePost, {}) }) }), _jsx(Route, { path: "/posts/:id/edit", element: _jsx(PrivateRoute, { children: _jsx(EditPost, {}) }) }), _jsx(Route, { path: "/courses", element: _jsx(PrivateRoute, { children: _jsx(Courses, {}) }) }), _jsx(Route, { path: "/courses/new", element: _jsx(PrivateRoute, { children: _jsx(CreateCourse, {}) }) }), _jsx(Route, { path: "/courses/:id", element: _jsx(PrivateRoute, { children: _jsx(CourseDetails, {}) }) }), _jsx(Route, { path: "/courses/:id/edit", element: _jsx(PrivateRoute, { children: _jsx(EditCourse, {}) }) }), _jsx(Route, { path: "/comments", element: _jsx(PrivateRoute, { children: _jsx(Comments, {}) }) }), _jsx(Route, { path: "/comments/new/:postId", element: _jsx(PrivateRoute, { children: _jsx(CreateComment, {}) }) }), _jsx(Route, { path: "/comments/:id/edit", element: _jsx(PrivateRoute, { children: _jsx(EditComment, {}) }) }), _jsx(Route, { path: "/profile", element: _jsx(PrivateRoute, { children: _jsx(Profile, {}) }) }), _jsx(Route, { path: "/profile/edit", element: _jsx(PrivateRoute, { children: _jsx(EditProfile, {}) }) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/" }) })] }) }));
}
