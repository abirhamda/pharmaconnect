import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const ProtectedRoute = ({ allowedRoles }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Affichage du loading avec un design amélioré
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 text-sm">Vérification des permissions...</p>
        </div>
      </div>
    );
  }

  // Redirection vers login si non authentifié
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Vérification de l'existence du rôle utilisateur
  const userRole = user?.role?.toLowerCase();
  if (!userRole) {
    console.warn('Utilisateur sans rôle détecté, redirection vers login');
    return <Navigate to="/login" replace />;
  }

  // Vérification des rôles autorisés
  if (allowedRoles && allowedRoles.length > 0) {
    // Normaliser les rôles autorisés en minuscules pour la comparaison
    const normalizedAllowedRoles = allowedRoles.map(role => role.toLowerCase());
    
    if (!normalizedAllowedRoles.includes(userRole)) {
      console.warn(`Accès refusé pour le rôle ${userRole} sur ${location.pathname}`);
      
      // Redirection intelligente vers le dashboard approprié selon le rôle
      const dashboardRoutes = {
        'admin': '/admin/dashboard',
        'pharmacist': '/pharmacist/dashboard',
        'doctor': '/doctor/prescriptions',
        'supplier': '/supplier/pharmacies'
      };

      const redirectPath = dashboardRoutes[userRole] || '/login';
      return <Navigate to={redirectPath} replace />;
    }
  }

  // Si tout est OK, afficher le contenu des routes enfants
  return <Outlet />;
};

export default ProtectedRoute;

