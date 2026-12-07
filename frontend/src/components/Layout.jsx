import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";

export default function Layout() {
  const { user, status, isAdmin, logout } = useAuth();
  const connected = status === "authenticated";

  return (
    <>
      <header>
        <nav>
          <NavLink to="/">Accueil</NavLink>
          {connected && <NavLink to="/recipes">Recettes</NavLink>}
          {connected && <NavLink to="/lists">Mes listes</NavLink>}
          {isAdmin && <NavLink to="/admin">Admin</NavLink>}
          {connected ? (
            <>
              <NavLink to="/profile">{user.prenom ?? user.email}</NavLink>
              <button type="button" onClick={logout}>
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Connexion</NavLink>
              <NavLink to="/register">Inscription</NavLink>
            </>
          )}
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
