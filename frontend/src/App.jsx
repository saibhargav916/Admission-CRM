import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Sidebar from "./components/layout/Sidebar";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import InstitutionPage from "./pages/InstitutionPage";
import CampusPage from "./pages/CampusPage";
import DepartmentPage from "./pages/DepartmentPage";
import ProgramPage from "./pages/ProgramPage";
import ApplicantPage from "./pages/ApplicantPage";
import UsersPage from "./pages/UsersPage";
import "./App.css";

const AppLayout = ({ children }) => (
  <div className="layout">
    <Sidebar />
    <div className="main-content">{children}</div>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            <Route path="/dashboard" element={
              <ProtectedRoute>
                <AppLayout><DashboardPage /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/institutions" element={
              <ProtectedRoute roles={["Admin"]}>
                <AppLayout><InstitutionPage /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/campus" element={
              <ProtectedRoute roles={["Admin"]}>
                <AppLayout><CampusPage /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/departments" element={
              <ProtectedRoute roles={["Admin"]}>
                <AppLayout><DepartmentPage /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/programs" element={
              <ProtectedRoute roles={["Admin"]}>
                <AppLayout><ProgramPage /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/applicants" element={
              <ProtectedRoute roles={["Admin", "AdmissionOfficer"]}>
                <AppLayout><ApplicantPage /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/users" element={
              <ProtectedRoute roles={["Admin"]}>
                <AppLayout><UsersPage /></AppLayout>
              </ProtectedRoute>
            } />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
