
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";


import Login from "./pages/Login";

import Register from "./pages/Register";

import Chat from "./pages/Chat";

import Profile from "./pages/Profile";

import ProfileSetup from "./pages/ProfileSetup";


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


function App() {

    return (

        <BrowserRouter>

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