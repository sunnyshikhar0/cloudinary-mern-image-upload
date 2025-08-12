import express from 'express';
import { v2 as cloudinary } from 'cloudinary';
import upload from '../middleware/upload.js';
import { Image } from '../models/Image.js';

const router = express.Router();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Helper function to upload to Cloudinary
const uploadToCloudinary = (fileBuffer, folder = 'uploads') => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      {
        folder: folder,
        resource_type: 'auto',
        quality: 'auto',
        fetch_format: 'auto'
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    ).end(fileBuffer);
  });
};

// Upload single image
router.post('/single', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }

    const { title, description, uploadedBy } = req.body;

    // Upload to Cloudinary
    console.log('📸 Uploading image to Cloudinary...');
    const result = await uploadToCloudinary(req.file.buffer, 'mern-app-uploads');
    
    // Save to database
    const newImage = new Image({
      title: title || 'Untitled Image',
      description: description || '',
      imageUrl: result.secure_url,
      publicId: result.public_id,
      uploadedBy: uploadedBy || 'Anonymous'
    });

    const savedImage = await newImage.save();
    console.log('✅ Image saved to database:', savedImage._id);

    res.status(201).json({
      success: true,
      message: 'Image uploaded successfully',
      data: {
        id: savedImage._id,
        title: savedImage.title,
        description: savedImage.description,
        imageUrl: savedImage.imageUrl,
        publicId: savedImage.publicId,
        uploadedBy: savedImage.uploadedBy,
        createdAt: savedImage.createdAt
      }
    });

  } catch (error) {
    console.error('❌ Upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload image',
      error: error.message
    });
  }
});

// Get all images
router.get('/images', async (_, res) => {
  try {
    const images = await Image.find()
      .sort({ createdAt: -1 })
      .limit(50); // Limit to recent 50 images

    res.json({
      success: true,
      count: images.length,
       images
    });

  } catch (error) {
    console.error('❌ Fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch images',
      error: error.message
    });
  }
});

// Delete image
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find image in database
    const image = await Image.findById(id);
    if (!image) {
      return res.status(404).json({
        success: false,
        message: 'Image not found'
      });
    }

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(image.publicId);
    
    // Delete from database
    await Image.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Image deleted successfully'
    });

  } catch (error) {
    console.error('❌ Delete error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete image',
      error: error.message
    });
  }
});

export default router;
