import { useEffect, useState } from "react";
import { deleteUser, listUsers, updateRole } from "../../api/admin.js";
import { useAuth } from "../../context/useAuth.js";

const LIMIT = 10;

export default function UsersTable({ version, onChange }) {
  const { user: me } = useAuth();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("id");
  const [users, setUsers] = useState(null);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    let ignore = false;
    listUsers({ page, limit: LIMIT, search, sort })
      .then((data) => {
        if (!ignore) setUsers(data.data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [page, search, sort, version]);

  function handleSearch(e) {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  function handleSort(e) {
    setPage(1);
    setSort(e.target.value);
  }

  function showError(err) {
    setInfo("");
    if (err.status === 409) {
      setError("Action impossible : il doit rester au moins un administrateur.");
    } else {
      setError(err.status ? err.message : "Impossible de joindre le serveur");
    }
  }

  async function handleRole(target, role) {
    setError("");
    try {
      await updateRole(target.id, role);
      setInfo(`${target.email} est maintenant ${role}.`);
      onChange();
    } catch (err) {
      showError(err);
    }
  }

  async function handleDelete(target) {
    if (!window.confirm(`Supprimer le compte ${target.email} ?`)) return;
    setError("");
    try {
      await deleteUser(target.id);
      setInfo(`${target.email} a été supprimé.`);
      if (users.length === 1 && page > 1) setPage(page - 1);
      onChange();
    } catch (err) {
      showError(err);
    }
  }

  return (
    <>
      <form className="ligne" onSubmit={handleSearch}>
        <label>
          Rechercher par nom
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </label>
        <button type="submit">Rechercher</button>
        <label>
          Trier par
          <select value={sort} onChange={handleSort}>
            <option value="id">Plus anciens</option>
            <option value="-id">Plus récents</option>
            <option value="nom">Nom (A → Z)</option>
            <option value="-nom">Nom (Z → A)</option>
            <option value="email">Email</option>
          </select>
        </label>
      </form>

      {error && <p className="erreur">{error}</p>}
      {info && <p className="succes">{info}</p>}

      {!users ? (
        <p>Chargement des utilisateurs…</p>
      ) : users.length === 0 ? (
        <p>Aucun utilisateur trouvé.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Nom</th>
              <th>Email</th>
              <th>Rôle</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const isMe = u.id === me.id;
              return (
                <tr key={u.id}>
                  <td>
                    {u.prenom} {u.nom}
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <select
                      value={u.role}
                      onChange={(e) => handleRole(u, e.target.value)}
                      disabled={isMe}
                    >
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td>
                    {isMe ? (
                      "(vous)"
                    ) : (
                      <button type="button" className="danger" onClick={() => handleDelete(u)}>
                        Supprimer
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <div className="pagination">
        <button
          type="button"
          className="secondaire"
          onClick={() => setPage(page - 1)}
          disabled={page === 1}
        >
          Précédent
        </button>
        <span>Page {page}</span>
        <button
          type="button"
          className="secondaire"
          onClick={() => setPage(page + 1)}
          disabled={!users || users.length < LIMIT}
        >
          Suivant
        </button>
      </div>
    </>
  );
}
