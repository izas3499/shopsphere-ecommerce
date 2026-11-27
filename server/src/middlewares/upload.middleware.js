const multer = require('multer');

const ApiError = require('../utils/ApiError');

const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      callback(new ApiError(400, 'Only JPEG, PNG, and WebP images are supported.'));
      return;
    }

    callback(null, true);
  },
});

const uploadSingleImage = (req, res, next) => {
  upload.single('image')(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      const statusCode = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      const message = error.code === 'LIMIT_FILE_SIZE'
        ? 'Image must be 5 MB or smaller.'
        : 'Unable to process the image upload.';
      next(new ApiError(statusCode, message));
      return;
    }

    if (error) {
      next(error);
      return;
    }

    if (!req.file) {
      next(new ApiError(400, 'Please select an image to upload.'));
      return;
    }

    next();
  });
};

module.exports = uploadSingleImage;
