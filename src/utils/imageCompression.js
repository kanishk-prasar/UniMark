/**
 * Client-side image compression utility
 * Optimized for AWS S3 Free-Tier (5GB limit)
 * 
 * Target: Max 800px width, ~250KB file size
 * Quality: 0.85 JPEG compression
 */

/**
 * Compress an image file to reduce size before S3 upload
 * @param {File} file - Original image file
 * @param {number} maxWidth - Maximum width in pixels (default: 800)
 * @param {number} quality - JPEG quality 0-1 (default: 0.85)
 * @returns {Promise<File>} Compressed image file
 */
export const compressImage = (file, maxWidth = 800, quality = 0.85) => {
  return new Promise((resolve, reject) => {
    // Validate file type
    if (!file.type.match(/image\/(jpeg|jpg|png)/)) {
      reject(new Error('Only JPEG and PNG images are supported'));
      return;
    }

    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    img.onload = () => {
      let width = img.width;
      let height = img.height;

      // Calculate new dimensions maintaining aspect ratio
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      // Set canvas size to new dimensions
      canvas.width = width;
      canvas.height = height;

      // Draw resized image
      ctx.drawImage(img, 0, 0, width, height);

      // Convert to JPEG blob with compression
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Image compression failed'));
            return;
          }

          // Create new File object from blob
          const compressedFile = new File(
            [blob],
            file.name.replace(/\.[^.]+$/, '.jpg'), // Force .jpg extension
            {
              type: 'image/jpeg',
              lastModified: Date.now(),
            }
          );

          // Log compression results
          const originalSizeKB = (file.size / 1024).toFixed(2);
          const compressedSizeKB = (compressedFile.size / 1024).toFixed(2);
          const compressionRatio = (
            ((file.size - compressedFile.size) / file.size) *
            100
          ).toFixed(1);

          console.log('Image Compression:', {
            originalSize: `${originalSizeKB} KB`,
            compressedSize: `${compressedSizeKB} KB`,
            saved: `${compressionRatio}%`,
            dimensions: `${width}x${height}`,
          });

          resolve(compressedFile);
        },
        'image/jpeg',
        quality
      );
    };

    img.onerror = () => {
      reject(new Error('Failed to load image'));
    };

    // Load image from file
    img.src = URL.createObjectURL(file);
  });
};

/**
 * Validate image file before compression
 * @param {File} file - Image file to validate
 * @returns {{ valid: boolean, error?: string }}
 */
export const validateImageFile = (file) => {
  const maxSize = 10 * 1024 * 1024; // 10MB original size limit
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];

  if (!file) {
    return { valid: false, error: 'No file selected' };
  }

  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'Only JPEG and PNG files are allowed' };
  }

  if (file.size > maxSize) {
    return { valid: false, error: 'File size must be less than 10MB' };
  }

  return { valid: true };
};

/**
 * Generate a unique filename for S3 storage
 * @param {string} userId - User ID
 * @param {string} productId - Product ID
 * @returns {string} S3 key path
 */
export const generateS3Key = (userId, productId) => {
  return `products/${userId}/${productId}.jpg`;
};

/**
 * Get readable file size string
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted size string
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};
