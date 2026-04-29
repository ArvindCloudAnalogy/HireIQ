import { Readable } from "node:stream";

import { v2 as cloudinary, type UploadApiOptions, type UploadApiResponse } from "cloudinary";

const cloudinaryCredentials = {
  cloudName: process.env.CLOUDINARY_CLOUD_NAME,
  apiKey: process.env.CLOUDINARY_API_KEY,
  apiSecret: process.env.CLOUDINARY_API_SECRET,
};

if (cloudinaryCredentials.cloudName && cloudinaryCredentials.apiKey && cloudinaryCredentials.apiSecret) {
  cloudinary.config({
    cloud_name: cloudinaryCredentials.cloudName,
    api_key: cloudinaryCredentials.apiKey,
    api_secret: cloudinaryCredentials.apiSecret,
    secure: true,
  });
}

function assertCloudinaryConfig() {
  if (
    !cloudinaryCredentials.cloudName ||
    !cloudinaryCredentials.apiKey ||
    !cloudinaryCredentials.apiSecret
  ) {
    throw new Error("Cloudinary environment variables are missing");
  }
}

/**
 * Uploads an in-memory file buffer to Cloudinary and returns the upload response.
 */
export function uploadBufferToCloudinary(
  buffer: Buffer,
  options: UploadApiOptions
): Promise<UploadApiResponse> {
  assertCloudinaryConfig();

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) {
        reject(error);
        return;
      }

      if (!result) {
        reject(new Error("Cloudinary upload failed"));
        return;
      }

      resolve(result);
    });

    Readable.from(buffer).pipe(uploadStream);
  });
}

export { cloudinary };