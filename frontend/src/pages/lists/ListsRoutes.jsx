import { Route, Routes } from "react-router-dom";

export default function ListsRoutes() {
  return (
    <Routes>
      <Route index element={<h1>Mes listes</h1>} />
    </Routes>
  );
}
