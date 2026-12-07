import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";

export default function ProtectedRoute({ adminOnly = false }) {
  const { status, isAdmin } = useAuth();
  const location = useLocation();

  if (status === "loading") return <p>Chargement…</p>;
  if (status === "anonymous")
    return <Navigate to="/login" replace state={{ from: location }} />;
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />;
  return <Outlet />;
}
