import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ allowedRole, children }) {
  const savedUser = JSON.parse(localStorage.getItem("cb_user") || "null");

  if (!savedUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && savedUser.role !== allowedRole) {
    return <Navigate to={`/${savedUser.role}-dashboard`} replace />;
  }

  return children;
}