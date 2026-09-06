
import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import Login from "./pages/Login";

import Register from "./pages/Register";

import Chat from "./pages/Chat";

import Profile from "./pages/Profile";

import ProfileSetup from "./pages/ProfileSetup";
import Dashboard from "./pages/Dashboard";
import MedicalReports from "./pages/MedicalReports";
import HealthTracking from "./pages/HealthTracking";


import "./App.css";


function ProtectedRoute({ children }) {

    const token = localStorage.getItem(
        "access_token"
    );


    if (!token) {

        return (

            <Navigate
                to="/"
                replace
            />

        );

    }


    return children;

}


function HealthMateNav() {
    const token = localStorage.getItem("access_token");

    return (
        <nav className="healthmate-nav">
            <div className="healthmate-nav-inner">
                <Link to="/dashboard" className="healthmate-brand">
                    HealthMate AI
                </Link>

                {token && (
                    <div className="healthmate-nav-links">
                        <Link to="/dashboard">Dashboard</Link>`r`n                        <Link to="/chat">AI Assistant</Link>`r`n                        <Link to="/profile">Profile</Link>`r`n                        <Link to="/medical-reports">Medical Reports</Link>`r`n                        <Link to="/health-tracking">Health Tracking</Link>
                        <Link to="/chat">AI Assistant</Link>
                        <Link to="/medical-reports">Reports</Link>
                        <Link to="/health-tracking">Health Tracking</Link>
                        <Link to="/profile">Profile</Link>
                    </div>
                )}
            </div>
        </nav>
    );
}
function App() {

    return (

        <BrowserRouter>

            <HealthMateNav />
            <Routes>


                <Route
                    path="/"
                    element={<Login />}
                />


                <Route
                    path="/register"
                    element={<Register />}
                />


                <Route
                    path="/profile-setup"
                    element={

                        <ProtectedRoute>

                            <ProfileSetup />

                        </ProtectedRoute>

                    }

                />


                <Route
                    path="/chat"
                    element={

                        <ProtectedRoute>

                            <Chat />

                        </ProtectedRoute>

                    }

                />


                <Route
                    path="/dashboard"
                    element={

                        <ProtectedRoute>

                            <Dashboard />

                        </ProtectedRoute>

                    }

                />


                <Route
                    path="/profile"
                    element={

                        <ProtectedRoute>

                            <Profile />

                        </ProtectedRoute>

                    }

                />


                <Route
                    path="*"
                    element={

                        <Navigate
                            to="/"
                            replace
                        />

                    }

                />


            </Routes>

        </BrowserRouter>

    );

}


export default App;






