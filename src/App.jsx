// App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import { useAuth } from "./context/AuthContext"
import Login from "./pages/LogIn"
import LandingPage from "./pages/LandingPage"
import DashboardLayout from "./DashboardLayouts"
import BuyerDashboard from "./pages/BuyersPage/BuyerDashboard"
import AddItems from "./pages/BuyersPage/AddItems"
import ManageSuppliers from "./pages/BuyersPage/ManageSuppliers"
import CreatePO from "./pages/BuyersPage/CreatePO"
import UserItems from "./pages/BuyersPage/UserItems"
import ViewPublicPO from "./pages/SupplierPage/ViewPublicPO"
import ViewPO from "./pages/BuyersPage/ViewPO"
import SupplierDashboard from "./pages/SupplierPage/SupplierDashboard"
import ViewInvitations from "./pages/SupplierPage/ViewPOInvitations"
import UserProfile from "./pages/Settings/UserProfile"

function App() {
  const { currentUser, userRole, loading } = useAuth()

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>
  }

  return (
    <Router>
      <Routes>
        {/* Public route */}
        <Route path="/login" element={<Login />} />

        {/* Protected routes */}
        {currentUser && userRole && (
          <Route path="/" element={<DashboardLayout />}>
            {/* Common dashboard (LandingPage) */}
            <Route path={`${userRole}/dashboard`} element={<LandingPage />} />

            {/* Shared routes - available for both buyers and suppliers */}
            <Route path={`${userRole}/view-public-po`} element={<ViewPublicPO />} />
            <Route path="profile" element={<UserProfile />} />

            {/* Buyer-only routes - only accessible if userRole is 'buyer' */}
            {userRole === "buyer" && (
              <>
                <Route path="buyer/add-items" element={<AddItems />} />
                <Route path="buyer/manage-suppliers" element={<ManageSuppliers />} />
                <Route path="buyer/create-po" element={<CreatePO />} />
                <Route path="buyer/my-items" element={<UserItems />} />
                <Route path="buyer/view-po" element={<ViewPO />} />
              </>
            )}

            {/* Supplier-only routes - only accessible if userRole is 'supplier' */}
            {userRole === "supplier" && (
              <>
                <Route path="supplier/view-invitations" element={<ViewInvitations />} />
              </>
            )}

            {/* Redirect unauthorized access attempts */}
            <Route 
              path="buyer/*" 
              element={
                userRole === "buyer" 
                  ? <Navigate to="/buyer/dashboard" replace /> 
                  : <Navigate to={`/${userRole}/dashboard`} replace />
              } 
            />
            <Route 
              path="supplier/*" 
              element={
                userRole === "supplier" 
                  ? <Navigate to="/supplier/dashboard" replace />
                  : <Navigate to={`/${userRole}/dashboard`} replace />
              } 
            />
          </Route>
        )}

        {/* Default redirect */}
        <Route
          path="*"
          element={
            currentUser
              ? userRole
                ? <Navigate to={`/${userRole}/dashboard`} replace />
                : <Navigate to="/login" replace />
              : <Navigate to="/login" replace />
          }
        />
      </Routes>
    </Router>
  )
}

export default App