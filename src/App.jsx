import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./Pages/Login";
import Home from "./Pages/Home";
import { useEffect } from "react";

export default function App() {
  useEffect(() => {
    const token = localStorage.getItem("authToken");
    const tokenTime = localStorage.getItem("authTokenTime");

    if (token && tokenTime) {
      const now = Date.now();
      const twentyFourHours = 24 * 60 * 60 * 1000;

      if (now - parseInt(tokenTime, 10) > twentyFourHours) {
        // Token expired
        localStorage.removeItem("authToken");
        localStorage.removeItem("authTokenTime");
        window.location.href = "/login"; // redirect to login
      }
    }
  }, []);

  return (
    <Router>
      <Routes>
        {/* Public route */}
        <Route path="/login" element={<Login />} />

        {/* Protected route */}
        <Route path="/" element={<Home />} />
      </Routes>
    </Router>
  );
}
