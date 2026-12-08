import { useState } from "react";
import { AuthContext } from "./authContextStore";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("medislot_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("medislot_token"));
  const [role, setRole] = useState(() => localStorage.getItem("medislot_role"));

  const login = (authUser, authToken) => {
    setUser(authUser);
    setToken(authToken);
    setRole(authUser.role);
    localStorage.setItem("medislot_user", JSON.stringify(authUser));
    localStorage.setItem("medislot_token", authToken);
    localStorage.setItem("medislot_role", authUser.role);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem("medislot_user");
    localStorage.removeItem("medislot_token");
    localStorage.removeItem("medislot_role");
  };

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

