import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
export default function Dashboard() {
    const { setToken, setUserId, setRole, setUserName } = useContext(AuthContext);
    function logout() {
        setToken(null);
        setUserId(null);
        setRole(null);
        setUserName(null);
    }
    return (_jsxs("div", { children: [_jsx("h1", { children: "\u00C1rea Logada" }), _jsx("button", { onClick: logout, children: "Sair" })] }));
}
