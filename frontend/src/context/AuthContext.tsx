import { createContext, useState, ReactNode } from "react";

interface AuthContextType {
  token: string | null;
  setToken: (token: string | null) => void;
  userId: number | null;
  setUserId: (id: number | null) => void;
  role: "USER" | "ADMIN" | null;
  setRole: (role: "USER" | "ADMIN" | null) => void;
  userName: string | null;
  setUserName: (name: string | null) => void;
}

export const AuthContext = createContext<AuthContextType>({
  token: null,
  setToken: () => {},
  userId: null,
  setUserId: () => {},
  role: null,
  setRole: () => {},
  userName: null,
  setUserName: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  // Carrega valores salvos no localStorage
  const [token, setTokenState] = useState<string | null>(
    localStorage.getItem("token")
  );
  const [userId, setUserIdState] = useState<number | null>(
    Number(localStorage.getItem("userId")) || null
  );
  const [role, setRoleState] = useState<"USER" | "ADMIN" | null>(
    (localStorage.getItem("role") as "USER" | "ADMIN" | null) || null
  );
  const [userName, setUserNameState] = useState<string | null>(
    localStorage.getItem("userName")
  );

  function setToken(token: string | null) {
    if (token) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }
    setTokenState(token);
  }

  function setUserId(id: number | null) {
    if (id) localStorage.setItem("userId", String(id));
    else localStorage.removeItem("userId");
    setUserIdState(id);
  }

  function setRole(value: "USER" | "ADMIN" | null) {
    if (value) localStorage.setItem("role", value);
    else localStorage.removeItem("role");
    setRoleState(value);
  }

  function setUserName(name: string | null) {
    if (name) {
      localStorage.setItem("userName", name);
    } else {
      localStorage.removeItem("userName");
    }
    setUserNameState(name);
  }

  return (
    <AuthContext.Provider value={{ token, setToken, userId, setUserId, role, setRole, userName, setUserName }}>
      {children}
    </AuthContext.Provider>
  );
}
