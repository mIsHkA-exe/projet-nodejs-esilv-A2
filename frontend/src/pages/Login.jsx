import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";

export default function Login() {
  const { login, status } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const from = location.state?.from?.pathname ?? "/";

  if (status === "authenticated") return <Navigate to={from} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err.status ? err.message : "Impossible de joindre le serveur");
      setSending(false);
    }
  }

  return (
    <>
      <h1>Connexion</h1>
      <form onSubmit={handleSubmit}>
        {error && <p className="erreur">{error}</p>}
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>
        <label>
          Mot de passe
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        <button type="submit" disabled={sending}>
          {sending ? "Connexion…" : "Se connecter"}
        </button>
        <p>
          Pas encore de compte ? <Link to="/register">Créer un compte</Link>
        </p>
      </form>
    </>
  );
}
