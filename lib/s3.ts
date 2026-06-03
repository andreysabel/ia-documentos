import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  CreateBucketCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const AWS_REGION = process.env.AWS_REGION || 'us-east-1';
// MinIO S3 API está en puerto 9000 (9001 es la console web)
const AWS_URL = process.env.AWS_URL || 'http://localhost:9000';
const AWS_USERNAME = process.env.AWS_USERNAME || 'rustfsadmin';
const AWS_PASSWORD = process.env.AWS_PASSWORD || 'rustfsadmin';
const BUCKET_NAME = 'ia-documentos';

let s3Client: S3Client | null = null;

function getS3Client(): S3Client {
  if (s3Client) return s3Client;

  s3Client = new S3Client({
    region: AWS_REGION,
    endpoint: AWS_URL,
    credentials: {
      accessKeyId: AWS_USERNAME,
      secretAccessKey: AWS_PASSWORD,
    },
    forcePathStyle: true,
  });

  return s3Client;
}

// Inicializar bucket si no existe
export async function initializeBucket(): Promise<void> {
  const client = getS3Client();

  try {
    await client.send(new HeadBucketCommand({ Bucket: BUCKET_NAME }));
    console.log(`✓ Bucket "${BUCKET_NAME}" already exists`);
  } catch (error: any) {
    if (error.name === 'NoSuchBucket') {
      try {
        await client.send(new CreateBucketCommand({ Bucket: BUCKET_NAME }));
        console.log(`✓ Bucket "${BUCKET_NAME}" created successfully`);
      } catch (createError) {
        console.error('✗ Failed to create bucket:', createError);
        throw createError;
      }
    } else {
      throw error;
    }
  }
}

// Subir archivo a RustFS con stream
export async function uploadFile(
  key: string,
  body: ReadableStream<Uint8Array> | Buffer,
  contentType: string,
  contentLength: number
): Promise<void> {
  const client = getS3Client();

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: body,
    ContentType: contentType,
    ContentLength: contentLength,
  });

  try {
    await client.send(command);
    console.log(`✓ File uploaded: ${key}`);
  } catch (error) {
    console.error('✗ Upload failed:', error);
    throw error;
  }
}

// Generar presigned URL para descarga (válida 15 minutos)
export async function generatePresignedUrl(key: string, expiresIn: number = 900): Promise<string> {
  const client = getS3Client();

  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
  });

  try {
    const url = await getSignedUrl(client, command, { expiresIn });
    return url;
  } catch (error) {
    console.error('✗ Failed to generate presigned URL:', error);
    throw error;
  }
}

// Obtener objeto desde RustFS
export async function getFile(key: string): Promise<ReadableStream<Uint8Array>> {
  const client = getS3Client();

  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
  });

  try {
    const response = await client.send(command);
    if (!response.Body) {
      throw new Error('No body in response');
    }
    return response.Body as ReadableStream<Uint8Array>;
  } catch (error) {
    console.error('✗ Failed to get file:', error);
    throw error;
  }
}

export function getBucketName(): string {
  return BUCKET_NAME;
}
