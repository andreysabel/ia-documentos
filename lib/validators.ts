import { FileMetadata } from './types';

// Validaciones de archivo
export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/pdf',
  'text/plain',
  'text/csv',
  'application/json',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100 MB

export function validateFileType(mimeType: string): boolean {
  return ALLOWED_MIME_TYPES.includes(mimeType);
}

export function validateFileSize(sizeBytes: number): boolean {
  return sizeBytes > 0 && sizeBytes <= MAX_FILE_SIZE;
}

export function validateFileName(name: string): boolean {
  // No permitir caracteres especiales peligrosos
  const invalidChars = /[<>:"/\\|?*\x00-\x1f]/g;
  return name.length > 0 && name.length <= 255 && !invalidChars.test(name);
}

export function validateTags(tags: string[]): boolean {
  if (!Array.isArray(tags)) return false;
  return (
    tags.length <= 20 &&
    tags.every(tag => typeof tag === 'string' && tag.length > 0 && tag.length <= 50)
  );
}

export function validateCustomMetadata(metadata: Record<string, any>): boolean {
  if (typeof metadata !== 'object' || metadata === null) return false;

  const maxKeys = 50;
  const keys = Object.keys(metadata);

  if (keys.length > maxKeys) return false;

  return keys.every(key => {
    const value = metadata[key];
    const isValidValue = typeof value === 'string' ||
                        typeof value === 'number' ||
                        typeof value === 'boolean';
    const isValidLength = typeof value === 'string' ? value.length <= 1000 : true;
    return isValidValue && isValidLength;
  });
}

export function validateUploadRequest(
  mimeType: string,
  sizeBytes: number,
  fileName: string,
  tags?: string[],
  customMetadata?: Record<string, any>
): { valid: boolean; error?: string } {
  if (!validateFileType(mimeType)) {
    return { valid: false, error: 'Tipo de archivo no permitido' };
  }

  if (!validateFileSize(sizeBytes)) {
    return { valid: false, error: `Tamaño máximo permitido: ${MAX_FILE_SIZE / 1024 / 1024}MB` };
  }

  if (!validateFileName(fileName)) {
    return { valid: false, error: 'Nombre de archivo inválido' };
  }

  if (tags && !validateTags(tags)) {
    return { valid: false, error: 'Tags inválidos' };
  }

  if (customMetadata && !validateCustomMetadata(customMetadata)) {
    return { valid: false, error: 'Metadatos personalizados inválidos' };
  }

  return { valid: true };
}
