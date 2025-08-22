import React, { useEffect, useState } from "react";
import { Plus, Trash2, ChevronDown, ChevronUp, Upload, X } from "lucide-react";

export default function ListOfCategories() {
  const [categories, setCategories] = useState([]);
  const [categoryData, setCategoryData] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState("");
  const [iconDeleting, setIconDeleting] = useState("");
  const [expandedCategories, setExpandedCategories] = useState(new Set());
  const [uploading, setUploading] = useState("");
  const [uploadingFile, setUploadingFile] = useState({});

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("http://localhost:3000/icon-categories", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.message || `Failed to load categories (${res.status})`);
        setCategories([]);
        return;
      }

      if (!data.status || typeof data.data !== "object") {
        setError("Invalid response format from server");
        setCategories([]);
        return;
      }

      const categoryNames = Object.keys(data.data);
      setCategories(categoryNames);
      setCategoryData(data.data);
    } catch (err) {
      setError(`Error fetching categories: ${err.message}`);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const totalCategories = Object.keys(categoryData).length;

  const totalIcons = Object.values(categoryData).reduce(
    (acc, icons) => acc + (Array.isArray(icons) ? icons.length : 0),
    0
  );

  const fetchCategoryIcons = async (categoryName) => {
    try {
      const res = await fetch(
        `http://localhost:3000/icon-category/${categoryName}`,
        {
          credentials: "include",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        }
      );
      const data = await res.json();

      if (res.ok && data.success) {
        setCategoryData((prev) => ({
          ...prev,
          [categoryName]: data.category[categoryName]?.data || [],
        }));
      }
    } catch (err) {
      console.error(`Error fetching icons for ${categoryName}:`, err);
    }
  };

  const handleDelete = async (name) => {
    setError("");
    setSuccess("");

    if (!window.confirm(`Delete category "${name}"?`)) return;

    setDeleting(name);
    try {
      const res = await fetch("http://localhost:3000/delete-icon-category", {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({ name: name.toLowerCase() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.message || `Failed to delete (${res.status})`);
        return;
      }

      setCategories((prev) =>
        prev.filter((c) => c.toLowerCase() !== name.toLowerCase())
      );
      setCategoryData((prev) => {
        const newData = { ...prev };
        delete newData[name];
        return newData;
      });
      setSuccess(data?.message || `"${name}" deleted`);
    } catch (err) {
      setError(`Failed to connect to server: ${err.message}`);
    } finally {
      setDeleting("");
    }
  };

  const handleIconDelete = async (categoryName, iconUrl) => {
    if (!window.confirm("Delete this icon?")) return;

    setIconDeleting(iconUrl);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(
        `http://localhost:3000/delete-icon/${categoryName}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
          body: JSON.stringify({ iconUrl }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data?.message || "Failed to delete icon");
        return;
      }

      setCategoryData((prev) => ({
        ...prev,
        [categoryName]: prev[categoryName].filter((url) => url !== iconUrl),
      }));

      setSuccess("Icon deleted successfully");
    } catch (err) {
      setError(`Error deleting icon: ${err.message}`);
    } finally {
      setIconDeleting("");
    }
  };

  const toggleCategory = (categoryName) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryName)) {
      newExpanded.delete(categoryName);
    } else {
      newExpanded.add(categoryName);
      if (!categoryData[categoryName]) {
        fetchCategoryIcons(categoryName);
      }
    }
    setExpandedCategories(newExpanded);
  };

  const handleFileUpload = async (categoryName, files) => {
    if (!files || files.length === 0) return;

    setUploading(categoryName);
    setError("");
    setSuccess("");

    const formData = new FormData();
    files.forEach((file) => {
      formData.append("icons", file);
    });

    try {
      const res = await fetch(
        `http://localhost:3000/icon-category/${categoryName.toLowerCase()}/upload`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
          body: formData,
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data?.message || `Upload failed (${res.status})`);
        return;
      }

      setCategoryData((prev) => ({
        ...prev,
        [categoryName]: [
          ...(prev[categoryName] || []),
          ...(data.data.iconUrls || []),
        ],
      }));

      setSuccess(
        `${files.length} icon(s) uploaded to ${categoryName} successfully!`
      );
      setUploadingFile((prev) => ({ ...prev, [categoryName]: [] }));
    } catch (err) {
      setError(`Upload failed: ${err.message}`);
    } finally {
      setUploading("");
    }
  };

  const handleFileInputChange = (categoryName, event) => {
    const files = Array.from(event.target.files);
    setUploadingFile((prev) => ({ ...prev, [categoryName]: files }));
  };

  return (
    <div className="p-4 max-w-4xl mx-auto my-20">
      <h2 className="text-3xl sm:text-4xl font-semibold text-gray-800 mb-6 tracking-tight">
        <span className="font-serif text-black">Categories</span>
      </h2>

      {/* Totals */}
      <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-center">
        <div className="bg-white border border-gray-200 rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Total Active Categories</p>
          <p className="text-2xl font-semibold text-gray-800">
            {Object.keys(categoryData).length}
          </p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Total Icons</p>
          <p className="text-2xl font-semibold text-gray-800">
            {Object.values(categoryData).reduce(
              (acc, icons) => acc + (Array.isArray(icons) ? icons.length : 0),
              0
            )}
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 px-3 py-2 rounded mb-3">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-100 text-green-700 px-3 py-2 rounded mb-3">
          {success}
        </div>
      )}

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="space-y-3">
          {categories.map((cat) => (
            <div
              key={cat}
              className="border border-gray-600 rounded-lg overflow-hidden"
            >
              <div className="bg-gray-800 text-white p-5 flex justify-between items-center">
                <div
                  className="flex items-center gap-3 cursor-pointer flex-1"
                  onClick={() => toggleCategory(cat)}
                >
                  <span className="text-2xl capitalize">{cat}</span>
                  <span className="text-sm text-gray-400">
                    ({categoryData[cat]?.length || 0} icons)
                  </span>
                  {expandedCategories.has(cat) ? (
                    <ChevronUp size={20} />
                  ) : (
                    <ChevronDown size={20} />
                  )}
                </div>

                <button
                  onClick={() => handleDelete(cat)}
                  disabled={deleting === cat}
                  className="p-1 rounded hover:bg-gray-700 cursor-pointer ml-3"
                  aria-label={`Delete ${cat}`}
                >
                  {deleting === cat ? (
                    <span className="text-sm text-gray-300">Deleting...</span>
                  ) : (
                    <Trash2 size={20} className="text-red-400" />
                  )}
                </button>
              </div>

              <div
                className={`overflow-hidden transition-all duration-500 ease-in-out ${
                  expandedCategories.has(cat)
                    ? "max-h-[2000px] opacity-100"
                    : "max-h-0 opacity-0"
                }`}
              >
                <div className="bg-gray-50 p-4">
                  <div className="mb-4 p-3 bg-white rounded border border-gray-200">
                    <h4 className="font-semibold mb-3 text-gray-800">
                      Upload New Icon
                    </h4>
                    <div className="flex items-center gap-3">
                      <input
                        type="file"
                        accept="image/*,.svg"
                        multiple
                        onChange={(e) => handleFileInputChange(cat, e)}
                        className="flex-1 text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
                        disabled={uploading === cat}
                      />
                      <button
                        onClick={() =>
                          handleFileUpload(cat, uploadingFile[cat])
                        }
                        disabled={
                          !uploadingFile[cat]?.length || uploading === cat
                        }
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        {uploading === cat ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            Uploading...
                          </>
                        ) : (
                          <>
                            <Upload size={16} />
                            Upload
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-3 text-gray-800">
                      Current Icons
                    </h4>
                    {categoryData[cat] && categoryData[cat].length > 0 ? (
                      <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-3">
                        {categoryData[cat].map((iconUrl, iconIdx) => (
                          <div
                            key={iconIdx}
                            className="relative aspect-square bg-white border border-gray-200 rounded-lg p-2 group hover:shadow-md transition-shadow"
                          >
                            {/* Icon Image */}
                            <img
                              src={iconUrl}
                              alt={`Icon ${iconIdx + 1}`}
                              className="w-full h-full object-contain"
                              onError={(e) => {
                                e.target.style.display = "none";
                                e.target.nextSibling.style.display = "block";
                              }}
                            />

                            {/* Fallback Text if Image Fails */}
                            <div className="hidden text-xs text-gray-500 text-center">
                              Failed to load
                            </div>

                            {/* Trash Icon: shown only on hover */}
                            <button
                              className="absolute top-1 right-1 hidden group-hover:flex items-center justify-center text-red-500 hover:text-red-700 bg-white rounded-full p-1 shadow"
                              title="Delete icon"
                              disabled={iconDeleting === iconUrl}
                              onClick={() => handleIconDelete(cat, iconUrl)}
                            >
                              {iconDeleting === iconUrl ? (
                                <div className="w-3 h-3 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                              ) : (
                                <Trash2 size={16} />
                              )}
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500 bg-white rounded-lg border border-gray-200">
                        <Plus
                          size={48}
                          className="mx-auto mb-2 text-gray-300"
                        />
                        <p>No icons in this category yet.</p>
                        <p className="text-sm">Upload your first icon above!</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {categories.length === 0 && (
            <div className="text-gray-500 text-center py-8">
              No categories found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
