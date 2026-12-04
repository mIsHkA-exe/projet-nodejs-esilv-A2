import { Route, Routes } from "react-router-dom";

export default function RecipesRoutes() {
  return (
    <Routes>
      <Route index element={<h1>Recettes</h1>} />
    </Routes>
  );
}
