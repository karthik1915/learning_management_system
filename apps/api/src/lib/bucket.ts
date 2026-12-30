import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
  type PutObjectCommandInput,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required storage environment variable: ${name}`);
  }
  return value;
}

export const bucketName =
  process.env.STORAGE_BUCKET?.trim() ||
  process.env.NEON_STORAGE_BUCKET?.trim() ||
  "lms-dev";

const endpoint =
  process.env.AWS_ENDPOINT_URL_S3?.trim() ||
  process.env.S3_ENDPOINT?.trim() ||
  undefined;

const region = process.env.AWS_REGION?.trim() || "us-east-1";

const forcePathStyle =
  process.env.S3_FORCE_PATH_STYLE !== undefined
    ? process.env.S3_FORCE_PATH_STYLE === "true"
    : Boolean(endpoint);

let clientSingleton: S3Client | null = null;

export function getBucketClient(): S3Client {
  if (clientSingleton) return clientSingleton;

  clientSingleton = new S3Client({
    region,
    endpoint,
    forcePathStyle,
    credentials: {
      accessKeyId: requiredEnv("AWS_ACCESS_KEY_ID"),
      secretAccessKey: requiredEnv("AWS_SECRET_ACCESS_KEY"),
    },
  });

  return clientSingleton;
}

export const bucket = getBucketClient();

export function buildTenantObjectKey(params: {
  tenantId: string;
  scope: "public" | "courses" | "submissions" | "certificates";
  fileName: string;
}): string {
  const safeName = params.fileName
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const suffix = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
  return `tenants/${params.tenantId}/${params.scope}/${suffix}-${safeName || "file"}`;
}

export async function putBucketObject(params: {
  key: string;
  body: PutObjectCommandInput["Body"];
  contentType?: string;
  cacheControl?: string;
  metadata?: Record<string, string>;
  targetBucket?: string;
}) {
  const target = params.targetBucket ?? bucketName;
  return bucket.send(
    new PutObjectCommand({
      Bucket: target,
      Key: params.key,
      Body: params.body,
      ContentType: params.contentType,
      CacheControl: params.cacheControl,
      Metadata: params.metadata,
    }),
  );
}

export async function getBucketObject(key: string, targetBucket = bucketName) {
  return bucket.send(
    new GetObjectCommand({
      Bucket: target,
      Key: key,
    }),
  );
}

export async function headBucketObject(key: string, targetBucket = bucketName) {
  return bucket.send(
    new HeadObjectCommand({
      Bucket: target,
      Key: key,
    }),
  );
}

export async function deleteBucketObject(
  key: string,
  targetBucket = bucketName,
) {
  return bucket.send(
    new DeleteObjectCommand({
      Bucket: target,
      Key: key,
    }),
  );
}

export async function createUploadUrl(params: {
  key: string;
  contentType: string;
  expiresInSeconds?: number;
  targetBucket?: string;
}) {
  const target = params.targetBucket ?? bucketName;
  const command = new PutObjectCommand({
    Bucket: target,
    Key: params.key,
    ContentType: params.contentType,
  });

  const url = await getSignedUrl(bucket, command, {
    expiresIn: params.expiresInSeconds ?? 300,
  });

  return { url, bucket: target, key: params.key };
}

export async function createDownloadUrl(params: {
  key: string;
  expiresInSeconds?: number;
  downloadFilename?: string;
  targetBucket?: string;
}) {
  const target = params.targetBucket ?? bucketName;
  const command = new GetObjectCommand({
    Bucket: target,
    Key: params.key,
    ...(params.downloadFilename
      ? {
          ResponseContentDisposition: `attachment; filename="${params.downloadFilename.replace(/"/g, "")}"`,
        }
      : {}),
  });

  const url = await getSignedUrl(bucket, command, {
    expiresIn: params.expiresInSeconds ?? 900,
  });

  return { url, bucket: target, key: params.key };
}
