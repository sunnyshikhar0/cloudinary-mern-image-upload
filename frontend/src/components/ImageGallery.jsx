import { useState, useEffect } from "react";

export default function ImageGallery({ refresh }) {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchImages = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8080";
      const response = await fetch(`${apiUrl}/api/upload/images`);
      const result = await response.json();

      if (result.success) {
        setImages(result.images);
      } else {
        setError(result.message || "Failed to fetch images");
      }
    } catch (error) {
      console.error("Fetch error:", error);
      setError("Failed to load images");
    } finally {
      setLoading(false);
    }
  };

  const deleteImage = async (id) => {
    if (!window.confirm("Are you sure you want to delete this image?")) {
      return;
    }

    try {
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8080";
      const response = await fetch(`${apiUrl}/api/upload/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (result.success) {
        setImages((prev) => prev.filter((img) => img._id !== id));
        alert("Image deleted successfully!");
      } else {
        alert(result.message || "Failed to delete image");
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("Failed to delete image");
    }
  };

  useEffect(() => {
    fetchImages();
  }, [refresh]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="card">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading images...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="text-center text-red-600">❌ {error}</div>
      </div>
    );
  }

  if (images?.length === 0) {
    return (
      <div className="card">
        <div className="text-center text-gray-500">
          <div className="text-6xl mb-4">🖼️</div>
          <p>No images uploaded yet.</p>
          <p className="text-sm">Upload your first image above!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        🖼️ Image Gallery ({images?.length})
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {images?.map((image) => (
          <div
            key={image._id}
            className="bg-gray-50 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow"
          >
            {/* Image */}
            <div className="aspect-w-16 aspect-h-12">
              <img
                src={image.imageUrl}
                alt={image.title}
                className="w-full h-48 object-cover"
                loading="lazy"
              />
            </div>

            {/* Content */}
            <div className="p-4">
              <h3 className="font-semibold text-gray-800 mb-2 truncate">
                {image.title}
              </h3>

              {image.description && (
                <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                  {image.description}
                </p>
              )}

              <div className="flex justify-between items-center text-xs text-gray-500 mb-3">
                <span>By: {image.uploadedBy}</span>
                <span>{formatDate(image.createdAt)}</span>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <a
                  href={image.imageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 text-center bg-blue-500 hover:bg-blue-600 text-white text-sm py-2 px-3 rounded transition-colors"
                >
                  View Full Size
                </a>

                <button
                  onClick={() => deleteImage(image._id)}
                  className="bg-red-500 hover:bg-red-600 text-white text-sm py-2 px-3 rounded transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
