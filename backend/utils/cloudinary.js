const cloudinary = require('cloudinary').v2;
const streamifier = require('streamifier');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const uploadImage = (buffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'tribalcrafts/products',
        transformation: [
          { width: 800, height: 800, crop: 'fill', quality: 'auto' },
          { width: 300, height: 300, crop: 'fill', quality: 'auto', gravity: "auto" }
        ]
      },
      (error, result) => {
        if (result) {
          resolve(result);
        } else {
          reject(error);
        }
      }
    );

    const stream = streamifier.createReadStream(buffer);
    stream.pipe(uploadStream);
  });
};

module.exports = { cloudinary, uploadImage };
