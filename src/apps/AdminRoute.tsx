import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface AdminRouteProps {
  allowedRoles: string[];
}

const AdminRoute = ({ allowedRoles }: AdminRouteProps) => {
  const { hasRole, loading } = useAuth();

  if (loading) {
    return null;
  }

  return hasRole(allowedRoles) ? <Outlet /> : <Navigate to="/" replace />;
};

export default AdminRoute;