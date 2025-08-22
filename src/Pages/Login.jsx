import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/";

  // If token exists, redirect immediately
  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (token) {
      navigate(from, { replace: true });
    }
  }, [navigate, from]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Invalid username or password");
      }

      // Save token in localStorage
      localStorage.setItem("authToken", data.token);

      // Redirect to intended page or home
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[85vh] bg-[#f9f9f9] px-4">
      <div className="max-w-md w-full text-center mb-8">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-2 tracking-tight font-serif">
          Admin Panel
        </h1>
        <p className="text-gray-600 text-sm sm:text-base">
          Manage your icon categories and uploads with ease. Secure access for
          administrators only.
        </p>
      </div>

      <div className="bg-white border border-[#e5e7eb] shadow-md rounded-xl p-8 w-full max-w-md">
        <h2 className="text-3xl sm:text-4xl font-semibold text-gray-800 mb-6 tracking-tight">
          <span className="font-serif text-black">Login</span>
        </h2>

        <form onSubmit={handleLogin} className="space-y-5">
          {/* Username */}
          <div>
            <label className="block text-sm font-medium text-[#374151] mb-1">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full px-4 py-2.5 border border-[#d1d5db] bg-[#fafafa] rounded-md focus:outline-none focus:ring-[1.5px] focus:ring-[#111827] focus:bg-white transition"
              placeholder="Your username"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-[#374151] mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2.5 border border-[#d1d5db] bg-[#fafafa] rounded-md focus:outline-none focus:ring-[1.5px] focus:ring-[#111827] focus:bg-white transition"
              placeholder="••••••••"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#111827] hover:bg-[#000000] text-white text-sm font-medium py-2.5 rounded-md transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {loading ? (
              <>
                <svg
                  className="animate-spin h-5 w-5 mr-2 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  ></path>
                </svg>
                Logging in...
              </>
            ) : (
              "Login"
            )}
          </button>
        </form>
        {error && (
          <p className="mt-4 text-sm text-[#dc2626] text-center">{error}</p>
        )}
      </div>
    </div>
  );
}
