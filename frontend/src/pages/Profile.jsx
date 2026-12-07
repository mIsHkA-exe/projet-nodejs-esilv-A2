import { useAuth } from "../context/useAuth.js";

export default function Profile() {
  const { user } = useAuth();

  return (
    <>
      <h1>Mon profil</h1>
      <p>
        {user.prenom} {user.nom}
      </p>
      <p>{user.email}</p>
      <p>Rôle : {user.role}</p>
    </>
  );
}
