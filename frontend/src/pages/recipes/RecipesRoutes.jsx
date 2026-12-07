import { Route, Routes } from "react-router-dom";
import RecipesList from "./RecipesList";
import RecipeDetail from "./RecipeDetail";
import RecipeForm from "./RecipeForm";
import IngredientsPage from "./IngredientsPage";

export default function RecipesRoutes() {
  return (
    <Routes>
      <Route index element={<RecipesList />} />
      <Route path="new" element={<RecipeForm />} />
      <Route path=":id" element={<RecipeDetail />} />
      <Route path=":id/edit" element={<RecipeForm />} />
      <Route path="ingredients" element={<IngredientsPage />} />
    </Routes>
  );
}