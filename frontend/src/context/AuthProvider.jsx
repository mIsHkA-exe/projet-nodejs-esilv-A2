import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext.js";
import * as authApi from "../api/auth.js";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(() =>
    localStorage.getItem("token") ? "loading" : "anonymous",
  );

  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    authApi
      .me()
      .then((data) => {
        setUser(data.user);
        setStatus("authenticated");
      })
      .catch(() => {
        localStorage.removeItem("token");
        setUser(null);
        setStatus("anonymous");
      });
  }, []);

  async function login(email, password) {
    const data = await authApi.login(email, password);
    localStorage.setItem("token", data.token);
    setUser(data.user);
    setStatus("authenticated");
    return data.user;
  }

  async function register(email, password, nom, prenom) {
    await authApi.register(email, password, nom, prenom);
    return login(email, password);
  }

  function logout() {
    localStorage.removeItem("token");
    setUser(null);
    setStatus("anonymous");
  }

  const value = {
    user,
    status,
    isAdmin: user?.role === "admin",
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
