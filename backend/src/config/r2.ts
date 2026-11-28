import "dotenv/config";
import { S3Client } from "@aws-sdk/client-s3";

const endpoint = process.env.R2_ENDPOINT;
const accessKeyId = process.env.R2_ACCESS_KEY_ID;
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
const bucketName = process.env.R2_BUCKET_NAME;
const publicUrl = process.env.R2_PUBLIC_URL;

if (
  !endpoint ||
  !accessKeyId ||
  !secretAccessKey ||
  !bucketName ||
  !publicUrl
) {
  throw new Error("Cloudflare R2 credentials are missing");
}

export const r2 = new S3Client({
  region: "auto",
  endpoint,

  credentials: {
    accessKeyId,
    secretAccessKey
  },

  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED"
});

export const R2_BUCKET_NAME = bucketName;

export const R2_PUBLIC_URL = publicUrl.replace(/\/+$/, "");

export default r2;