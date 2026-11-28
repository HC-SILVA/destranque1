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

  return (
    <div>
      <h1>Área Logada</h1>
      <button onClick={logout}>Sair</button>
    </div>
  );
}
