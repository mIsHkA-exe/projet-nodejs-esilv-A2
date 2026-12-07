import { Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import ListsPage from "./ListsPage.jsx";
import ListDetailPage from "./ListDetailPage.jsx";
import GenerateListPage from "./GenerateListPage.jsx";
import "./lists.css";

function ListsIndex() {
  const { user } = useAuth();
  const navigate = useNavigate();
  return <ListsPage user={user} navigate={navigate} />;
}

function GenerateList() {
  const navigate = useNavigate();
  return <GenerateListPage navigate={navigate} />;
}

function ListDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  if (!/^\d+$/.test(id)) return <Navigate to="/lists" replace />;
  return <ListDetailPage key={id} id={Number(id)} navigate={navigate} />;
}

export default function ListsRoutes() {
  return (
    <div className="app">
      <Routes>
        <Route index element={<ListsIndex />} />
        <Route path="generate" element={<GenerateList />} />
        <Route path=":id" element={<ListDetail />} />
      </Routes>
    </div>
  );
}
