import React, { useState } from "react";
import AddCategory from "./AddCategory";
import { Plus, LogOut } from "lucide-react"; // icon library (npm install lucide-react)
import ListOfCategories from "./ListOfCategories";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    navigate("/login"); // change to your login route if different
  };
  const baseButtonClasses = `
    inline-flex items-center gap-2
    text-white font-semibold
    px-5 py-2.5 rounded-full
    shadow-lg
    focus:outline-none focus:ring-4 transition-colors duration-300
    select-none
  `;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Sticky Navbar */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm shadow-md px-6 py-4 flex items-center justify-between">
        {/* Icon Manager Logo */}
        <h1 className="flex items-center gap-2 select-none">
          <span role="img" aria-label="bag">
            <img src="./admin.png" alt="" className="w-8 h-8 object-contain" />
          </span>
          <span className="text-lg font-bold text-gray-900 font-serif">
            IconBag
          </span>
        </h1>

        <div className="flex items-center gap-4">
          {/* Add New Category Button */}
          <button
            onClick={() => setIsModalOpen(true)}
            className={`${baseButtonClasses} bg-gradient-to-r from-gray-700 via-gray-800 to-gray-900 hover:from-gray-800 hover:via-gray-900 hover:to-black focus:ring-gray-600`}
            aria-label="Add New Category"
          >
            <Plus size={20} />
            <span>Add New Category</span>
          </button>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className={`${baseButtonClasses} bg-red-600 hover:bg-red-700 focus:ring-red-400`}
            aria-label="Logout"
          >
            <LogOut size={20} />
            {/* Logout icon */}
            Logout
          </button>
        </div>
      </nav>

      {/* Page Content */}
      <main className="flex-grow p-6">
        <AddCategory
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            window.location.reload();
          }}
        />

        <ListOfCategories />
      </main>

      {/* Footer */}
      <footer className="bg-white/90 backdrop-blur-sm shadow-inner px-6 py-4 text-center text-gray-600 font-serif">
        <span>
          © {new Date().getFullYear()} IconBag. Crafted by Bitech team.
        </span>
      </footer>
    </div>
  );
}
