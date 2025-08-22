import React, { useState } from "react";
import AddCategory from "./AddCategory";
import { Plus } from "lucide-react"; // icon library (npm install lucide-react)
import ListOfCategories from "./ListOfCategories";

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="relative h-screen p-4">
      <button
        onClick={() => setIsModalOpen(true)}
        className="absolute top-4 right-20 flex items-center gap-2 bg-gray-700 text-white px-4 py-2 rounded-full shadow-lg hover:bg-gray-800 transition-colors duration-200"
      >
        <Plus size={20} />
        <span>Add New Category</span>
      </button>

      <h1 className="text-2xl font-bold text-gray-900 uppercase ml-20">
        Admin Panel
      </h1>

      <AddCategory
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          window.location.reload();
        }}
      />
      <ListOfCategories />
    </div>
  );
}
