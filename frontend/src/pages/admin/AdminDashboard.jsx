import { useState } from "react";
import StatsPanel from "./StatsPanel.jsx";
import UsersTable from "./UsersTable.jsx";

export default function AdminDashboard() {
  const [version, setVersion] = useState(0);

  function refresh() {
    setVersion((v) => v + 1);
  }

  return (
    <>
      <h1>Administration</h1>
      <section>
        <h2>Statistiques</h2>
        <StatsPanel version={version} />
      </section>
      <section>
        <h2>Utilisateurs</h2>
        <UsersTable version={version} onChange={refresh} />
      </section>
    </>
  );
}
