import React, { Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/useAuth";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import BookAppointmentPage from "./pages/BookAppointmentPage";
import MyAppointmentsPage from "./pages/MyAppointmentsPage";

const DoctorPanel = React.lazy(() => import("./pages/DoctorPanel"));

function AppRoutes() {
  const { role } = useAuth();

  return (
    <>
      <NavBar />
      <main className="page-shell">
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route
            path="/book"
            element={<ProtectedRoute><BookAppointmentPage /></ProtectedRoute>}
          />
          <Route
            path="/my-appointments"
            element={<ProtectedRoute><MyAppointmentsPage /></ProtectedRoute>}
          />
          <Route
            path="/doctor"
            element={
              <ProtectedRoute>
                {role === "doctor"
                  ? (
                    <Suspense fallback={<div className="loading-state">Loading doctor tools...</div>}>
                      <DoctorPanel />
                    </Suspense>
                  )
                  : <Navigate to="/my-appointments" replace />}
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
