import { PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3Client } from "./client";

/**
 * Sanitizes a filename for S3 storage.
 */
export function sanitiseFilename(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9.-]/g, '_')
    .slice(0, 255);
}

/**
 * Generates a presigned URL for uploading a photo.
 */
export async function getUploadPresignedUrl(
  reportId: string,
  photoId: string,
  filename: string,
  contentType: string
): Promise<{ url: string; key: string }> {
  const sanitised = sanitiseFilename(filename);
  const key = `reports/${reportId}/photos/${photoId}/${sanitised}`;

  const command = new PutObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET!,
    Key: key,
    ContentType: contentType,
  });

  const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
  return { url, key };
}

/**
 * Generates a presigned URL for viewing a photo.
 */
export async function getDownloadPresignedUrl(key: string, expiresIn = 3600): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET!,
    Key: key,
  });

  return getSignedUrl(s3Client, command, { expiresIn });
}
