import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState } from "react";
import RegisterPage from "./pages/RegisterPage"; 
import LoginPage from "./pages/LoginPage";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import CustomerOnboardingForm from "./pages/CustomerOnboardingForm";
import CustomerProfile from "./pages/CustomerProfile";
import WatchlistFormPage from "./pages/WatchlistFormPage";
import AboutPage from "./pages/AboutPage";
import { AuthProvider } from "./context/AuthContext";
import "./App.css";
import Header from "./components/Header";
import AuthGuard from "./guards/AuthGuard";
import RoleGuard from "./guards/RoleGuard";
import Notification from "./pages/Notification";
import Footer from "./components/Footer";   // ✅ Import your Footer

export default function App() {
  const [collapsed, setCollapsed] = useState(false);

  // ✅ Lift notifications state here
  const [notifications, setNotifications] = useState([]);

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Protected routes */}
          <Route
            path="/*"
            element={
              <>
                {/* ✅ Pass notifications into Header */}
                <Header notifications={notifications} />

                <div className="app-container">
                  <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
                  <div className="main-content">
                    <Routes>
                      <Route
                        path="/dashboard/:id"
                        element={
                          <AuthGuard>
                            <RoleGuard>
                              <Dashboard />
                            </RoleGuard>
                          </AuthGuard>
                        }
                      />
                      <Route
                        path="/fill-details"
                        element={
                          <AuthGuard>
                            <RoleGuard>
                              <CustomerOnboardingForm />
                            </RoleGuard>
                          </AuthGuard>
                        }
                      />
                      <Route
                        path="/profile/:id"
                        element={
                          <AuthGuard>
                            <RoleGuard>
                              <CustomerProfile />
                            </RoleGuard>
                          </AuthGuard>
                        }
                      />
                      <Route
                        path="/notification/:id"
                        element={
                          <AuthGuard>
                            <RoleGuard>
                              {/* ✅ Pass notifications + setter into Notification */}
                              <Notification
                                notifications={notifications}
                                setNotifications={setNotifications}
                              />
                            </RoleGuard>
                          </AuthGuard>
                        }
                      />
                      <Route path="/WatchlistPageForm" element={<WatchlistFormPage />} />
                      <Route path="/about" element={<AboutPage />} />
                    </Routes>
                  </div>
                </div>
              </>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
