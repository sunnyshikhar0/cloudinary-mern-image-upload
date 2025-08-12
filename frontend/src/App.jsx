import { useState } from "react";
import ImageUpload from "./components/ImageUpload";
import ImageGallery from "./components/ImageGallery";

function App() {
  const [refreshGallery, setRefreshGallery] = useState(0);

  const handleUploadSuccess = (uploadedImage) => {
    console.log("Image uploaded:", uploadedImage);
    // Refresh gallery
    setRefreshGallery((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Cloudinary MERN Image Upload
          </h1>
          <p className="text-gray-600">
            Upload, store, and manage images with Cloudinary cloud storage
          </p>
        </div>

        {/* Upload Section */}
        <div className="mb-12">
          <ImageUpload onUploadSuccess={handleUploadSuccess} />
        </div>

        {/* Gallery Section */}
        <div>
          <ImageGallery refresh={refreshGallery} />
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-gray-500 text-sm">
          <p>Built with React, Node.js, MongoDB & Cloudinary</p>
        </div>
      </div>
    </div>
  );
}

export default App;
