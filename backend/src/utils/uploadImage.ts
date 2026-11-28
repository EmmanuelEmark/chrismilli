import sharp from "sharp";

import { randomUUID } from "node:crypto";

import {
  PutObjectCommand,
  DeleteObjectCommand
} from "@aws-sdk/client-s3";

import {
  r2,
  R2_BUCKET_NAME,
  R2_PUBLIC_URL
} from "../config/r2";

// ========================================
// UPLOADED IMAGE INTERFACE
// ========================================

interface UploadedImage {
  url: string;
  publicId: string;
}

// ========================================
// UPLOAD IMAGE TO CLOUDFLARE R2
// ========================================

export const uploadImage = async (
  buffer: Buffer
): Promise<UploadedImage> => {

  const image = sharp(buffer, {
    limitInputPixels: 25000000
  });

  const metadata = await image.metadata();

  const allowedFormats = [
    "jpeg",
    "png",
    "webp"
  ];

  if (
    !metadata.format ||
    !allowedFormats.includes(metadata.format)
  ) {
    throw new Error("Unsupported image format");
  }

  // Compress and convert image to WebP

  const processedImage = await image
    .rotate()
    .resize({
      width: 1200,
      height: 1200,
      fit: "inside",
      withoutEnlargement: true
    })
    .webp({
      quality: 85
    })
    .toBuffer();

  // Generate unique filename

  const key = `products/${randomUUID()}.webp`;

  // Upload image

  await r2.send(
    new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,

      Key: key,

      Body: processedImage,

      ContentType: "image/webp",

      CacheControl: "public, max-age=86400"
    })
  );

  // Return public URL and storage key

  return {
    url: `${R2_PUBLIC_URL}/${key}`,

    publicId: key
  };
};

// ========================================
// DELETE IMAGE FROM CLOUDFLARE R2
// ========================================

export const deleteImage = async (
  publicId: string
): Promise<void> => {

  if (
    !/^products\/[a-f0-9-]+\.webp$/.test(publicId)
  ) {
    throw new Error("Invalid image storage key");
  }

  await r2.send(
    new DeleteObjectCommand({
      Bucket: R2_BUCKET_NAME,

      Key: publicId
    })
  );
};