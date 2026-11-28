import "dotenv/config";

import {
  PutObjectCommand,
  HeadObjectCommand,
  DeleteObjectCommand
} from "@aws-sdk/client-s3";

import { randomUUID } from "node:crypto";

import {
  r2,
  R2_BUCKET_NAME,
  R2_PUBLIC_URL
} from "../config/r2";

const testR2 = async () => {
  const key = `tests/${randomUUID()}.txt`;
  let uploaded = false;

  try {
    // Test uploading

    await r2.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: key,
        Body: "Chrismilli storage connection test",
        ContentType: "text/plain"
      })
    );

    uploaded = true;

    console.log("R2 upload successful");

    // Test object access

    await r2.send(
      new HeadObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: key
      })
    );

    console.log("R2 object verification successful");

    // Test public access

    const response = await fetch(
      `${R2_PUBLIC_URL}/${key}`
    );

    if (!response.ok) {
      throw new Error(
        `Public URL test failed: ${response.status}`
      );
    }

    const content = await response.text();

    if (content !== "Chrismilli storage connection test") {
      throw new Error("Unexpected public object content");
    }

    console.log("R2 public access successful");

    console.log("Cloudflare R2 connected successfully");

  } catch (error) {
    console.error("R2 connection failed:", error);
    process.exitCode = 1;

  } finally {
    if (uploaded) {
      try {
        await r2.send(
          new DeleteObjectCommand({
            Bucket: R2_BUCKET_NAME,
            Key: key
          })
        );

        console.log("R2 test file deleted successfully");

      } catch (error) {
        console.error("R2 cleanup failed:", error);
        process.exitCode = 1;
      }
    }
  }
};

testR2();