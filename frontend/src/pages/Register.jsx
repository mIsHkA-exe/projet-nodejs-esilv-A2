import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";

const emptyForm = { nom: "", prenom: "", email: "", password: "", confirm: "" };

export default function Register() {
  const { register, status } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  if (status === "authenticated") return <Navigate to="/" replace />;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) {
      setError("Les deux mots de passe ne correspondent pas");
      return;
    }
    setSending(true);
    try {
      await register(
        form.email.trim(),
        form.password,
        form.nom.trim(),
        form.prenom.trim() || undefined,
      );
    } catch (err) {
      setError(err.status ? err.message : "Impossible de joindre le serveur");
      setSending(false);
    }
  }

  return (
    <>
      <h1>Inscription</h1>
      <form onSubmit={handleSubmit}>
        {error && <p className="erreur">{error}</p>}
        <label>
          Nom
          <input
            name="nom"
            value={form.nom}
            onChange={handleChange}
            autoComplete="family-name"
            required
          />
        </label>
        <label>
          Prénom (facultatif)
          <input
            name="prenom"
            value={form.prenom}
            onChange={handleChange}
            autoComplete="given-name"
          />
        </label>
        <label>
          Email
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />
        </label>
        <label>
          Mot de passe (8 caractères minimum)
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </label>
        <label>
          Confirmer le mot de passe
          <input
            type="password"
            name="confirm"
            value={form.confirm}
            onChange={handleChange}
            autoComplete="new-password"
            required
          />
        </label>
        <button type="submit" disabled={sending}>
          {sending ? "Création…" : "Créer mon compte"}
        </button>
        <p>
          Déjà inscrit ? <Link to="/login">Se connecter</Link>
        </p>
      </form>
    </>
  );
}
