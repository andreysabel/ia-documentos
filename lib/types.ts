// Tipos principales de la aplicación
export interface FileMetadata {
  id: string;
  originalName: string;
  s3Key: string; // UUID en RustFS
  extension: string;
  sizeBytes: number;
  mimeType: string;
  sha256Hash: string;
  createdAt: Date;
  tags: string[];
  customMetadata: Record<string, string | number | boolean>;
  downloadCount: number;
}

export interface UploadRequest {
  file: File;
  tags: string[];
  customMetadata: Record<string, string | number | boolean>;
}

export interface UploadResponse {
  success: boolean;
  data?: FileMetadata;
  error?: string;
  isDuplicate?: boolean;
}

export interface SearchFiltersType {
  query?: string;
  tags?: string[];
  customMetadata?: Record<string, string | number | boolean>;
  limit?: number;
  skip?: number;
}

export interface FileListResponse {
  files: FileMetadata[];
  total: number;
  hasMore: boolean;
}

export interface PresignedUrlResponse {
  url: string;
  expiresIn: number;
}

export interface ApiErrorResponse {
  error: string;
  statusCode: number;
}

// Helper para transformar _id de MongoDB a id
export function transformMongoFile(file: any): FileMetadata {
  return {
    id: file._id ? file._id.toString() : file.id,
    originalName: file.originalName,
    s3Key: file.s3Key,
    extension: file.extension,
    sizeBytes: file.sizeBytes,
    mimeType: file.mimeType,
    sha256Hash: file.sha256Hash,
    createdAt: new Date(file.createdAt),
    tags: file.tags || [],
    customMetadata: file.customMetadata || {},
    downloadCount: file.downloadCount || 0,
  };
}
