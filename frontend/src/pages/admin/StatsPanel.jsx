import { useEffect, useState } from "react";
import { getStats } from "../../api/admin.js";

const visibilityLabels = { public: "publiques", private: "privées", shared: "partagées" };

export default function StatsPanel({ version }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    getStats()
      .then((data) => {
        if (!ignore) setStats(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [version]);

  if (error) return <p className="erreur">{error}</p>;
  if (!stats) return <p>Chargement des statistiques…</p>;

  return (
    <div className="grille">
      <div className="carte">
        <h3>Utilisateurs</h3>
        <p className="chiffre">{stats.users.total}</p>
        <p>dont {stats.users.byRole.admin ?? 0} admin(s)</p>
      </div>
      <div className="carte">
        <h3>Recettes</h3>
        <p className="chiffre">{stats.recipes.total}</p>
        <p>
          {Object.entries(stats.recipes.byVisibility)
            .map(([key, count]) => `${count} ${visibilityLabels[key] ?? key}`)
            .join(", ") || "aucune"}
        </p>
      </div>
      <div className="carte">
        <h3>Ingrédients</h3>
        <p className="chiffre">{stats.ingredients.total}</p>
      </div>
      <div className="carte">
        <h3>Listes de courses</h3>
        <p className="chiffre">{stats.shoppingLists.total}</p>
      </div>
    </div>
  );
}
