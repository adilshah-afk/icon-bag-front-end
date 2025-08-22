import React, { useEffect, useState } from "react";
import { Plus, Trash2, ChevronDown, ChevronUp, Upload, X } from "lucide-react";

export default function ListOfCategories() {
  const [categories, setCategories] = useState([]);
  const [categoryData, setCategoryData] = useState({}); // Store icons for each category
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState("");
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
        // credentials: "include",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`, // or wherever you store your token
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

      // The backend already filters deleted categories, so just take keys
      const categoryNames = Object.keys(data.data);
      setCategories(categoryNames);

      // Store the full category data for icons
      setCategoryData(data.data);
    } catch (err) {
      setError(`Error fetching categories: ${err.message}`);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategoryIcons = async (categoryName) => {
    try {
      const res = await fetch(
        `http://localhost:3000/icon-category/${categoryName}`,
        {
          credentials: "include",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`, // or wherever you store your token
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

          Authorization: `Bearer ${localStorage.getItem("authToken")}`, // or wherever you store your token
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

  const toggleCategory = (categoryName) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryName)) {
      newExpanded.delete(categoryName);
    } else {
      newExpanded.add(categoryName);
      // Fetch icons when expanding if we don't have them yet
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
      formData.append("icons", file); // name must match multer field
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

      // Merge the new icons into the category
      setCategoryData((prev) => ({
        ...prev,
        [categoryName]: [
          ...(prev[categoryName] || []),
          ...(data.data.iconUrls || []), // backend returns array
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
    const files = Array.from(event.target.files); // all selected files
    setUploadingFile((prev) => ({ ...prev, [categoryName]: files }));
  };

  return (
    <div className="p-4 max-w-4xl mx-auto my-20">
      <h2 className="font-bold text-2xl mb-3 uppercase">Categories</h2>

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
              {/* Category Header */}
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

              {/* Expanded Content with transition */}
              <div
                className={`overflow-hidden transition-all duration-500 ease-in-out ${
                  expandedCategories.has(cat)
                    ? "max-h-[2000px] opacity-100"
                    : "max-h-0 opacity-0"
                }`}
              >
                <div className="bg-gray-50 p-4">
                  {/* Upload Section */}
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
                        className="flex-1 text-sm text-gray-600 
             file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 
             file:text-sm file:bg-gray-100 file:text-gray-700 
             hover:file:bg-gray-200"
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

                  {/* Icons Grid */}
                  <div>
                    <h4 className="font-semibold mb-3 text-gray-800">
                      Current Icons
                    </h4>
                    {categoryData[cat] && categoryData[cat].length > 0 ? (
                      <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-3">
                        {categoryData[cat].map((iconUrl, iconIdx) => (
                          <div
                            key={iconIdx}
                            className="aspect-square bg-white border border-gray-200 rounded-lg p-2 flex items-center justify-center hover:shadow-md transition-shadow"
                          >
                            <img
                              src={
                                iconUrl.startsWith("http")
                                  ? iconUrl
                                  : `${iconUrl}`
                              }
                              alt={`Icon ${iconIdx + 1}`}
                              className="w-full h-full object-contain"
                              onError={(e) => {
                                e.target.style.display = "none";
                                e.target.nextSibling.style.display = "block";
                              }}
                            />
                            <div className="hidden text-xs text-gray-500 text-center">
                              Failed to load
                            </div>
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
