import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
// import "./style.scss";
import "./index.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "./context/AuthContext";
import OTPPage from "./pages/OTPPage";

function App() {
  const { currentUser } = useContext(AuthContext);

  const ProtectedRoute = ({ children }) => {
    const user = JSON.parse(localStorage.getItem("user"));

    if (!currentUser.uid) {
      if (!user) {
        // console.log(user);
        return <Navigate to="/login" />;
      }
    }

    return children;
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/">
          <Route
            index
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="otp" element={<OTPPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
