import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useState } from "react";
export const AuthContext = createContext({
    token: null,
    setToken: () => { },
    userId: null,
    setUserId: () => { },
    role: null,
    setRole: () => { },
    userName: null,
    setUserName: () => { },
});
export function AuthProvider({ children }) {
    // Carrega valores salvos no localStorage
    const [token, setTokenState] = useState(localStorage.getItem("token"));
    const [userId, setUserIdState] = useState(Number(localStorage.getItem("userId")) || null);
    const [role, setRoleState] = useState(localStorage.getItem("role") || null);
    const [userName, setUserNameState] = useState(localStorage.getItem("userName"));
    function setToken(token) {
        if (token) {
            localStorage.setItem("token", token);
        }
        else {
            localStorage.removeItem("token");
        }
        setTokenState(token);
    }
    function setUserId(id) {
        if (id)
            localStorage.setItem("userId", String(id));
        else
            localStorage.removeItem("userId");
        setUserIdState(id);
    }
    function setRole(value) {
        if (value)
            localStorage.setItem("role", value);
        else
            localStorage.removeItem("role");
        setRoleState(value);
    }
    function setUserName(name) {
        if (name) {
            localStorage.setItem("userName", name);
        }
        else {
            localStorage.removeItem("userName");
        }
        setUserNameState(name);
    }
    return (_jsx(AuthContext.Provider, { value: { token, setToken, userId, setUserId, role, setRole, userName, setUserName }, children: children }));
}
