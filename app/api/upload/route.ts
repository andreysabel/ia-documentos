import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { connectToDatabase } from '@/lib/db';
import { uploadFile, initializeBucket } from '@/lib/s3';
import { calculateSHA256 } from '@/lib/hash';
import { validateUploadRequest } from '@/lib/validators';
import { fileModel } from '@/models/File';
import { UploadResponse, ApiErrorResponse } from '@/lib/types';

export async function POST(request: NextRequest): Promise<NextResponse<UploadResponse | ApiErrorResponse>> {
  try {
    // Parsear FormData
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const tagsJson = formData.get('tags') as string;
    const metadataJson = formData.get('metadata') as string;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Parsear metadatos
    const tags = tagsJson ? JSON.parse(tagsJson) : [];
    const customMetadata = metadataJson ? JSON.parse(metadataJson) : {};

    // Validar - convertir Blob a Buffer
    const blob = file instanceof Blob ? file : new Blob([file]);
    const arrayBuffer = await blob.arrayBuffer();
    const fileBuffer = Buffer.from(arrayBuffer);
    const validation = validateUploadRequest(
      file.type,
      fileBuffer.byteLength,
      file.name,
      tags,
      customMetadata
    );

    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error || 'Validation failed' },
        { status: 400 }
      );
    }

    // Calcular hash SHA-256
    const sha256Hash = calculateSHA256(Buffer.from(fileBuffer));

    // Conectar a BD
    const { db } = await connectToDatabase();
    await fileModel.initialize(db);

    // Verificar si el archivo ya existe
    const existingFile = await fileModel.findByHash(sha256Hash);
    if (existingFile) {
      return NextResponse.json(
        {
          success: false,
          error: 'Este archivo ya existe en el sistema',
          isDuplicate: true,
          data: existingFile,
        },
        { status: 409 }
      );
    }

    // Generar UUID para archivo
    const s3Key = uuidv4();
    const extension = file.name.split('.').pop() || '';

    // Intentar inicializar bucket e subir a RustFS
    let uploadedToRustFS = false;
    try {
      await initializeBucket();
      await uploadFile(
        s3Key,
        Buffer.from(fileBuffer),
        file.type,
        fileBuffer.byteLength
      );
      uploadedToRustFS = true;
      console.log(`✅ Archivo subido a RustFS: ${s3Key}`);
    } catch (s3Error) {
      console.warn(`⚠️ RustFS no disponible, guardando solo en MongoDB: ${s3Error instanceof Error ? s3Error.message : String(s3Error)}`);
    }

    // Registrar en MongoDB
    const fileDoc = await fileModel.create({
      originalName: file.name,
      s3Key,
      extension,
      sizeBytes: fileBuffer.byteLength,
      mimeType: file.type,
      sha256Hash,
      tags,
      customMetadata,
      downloadCount: 0,
      createdAt: new Date(),
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          id: fileDoc._id,
          originalName: fileDoc.originalName,
          s3Key: fileDoc.s3Key,
          extension: fileDoc.extension,
          sizeBytes: fileDoc.sizeBytes,
          mimeType: fileDoc.mimeType,
          sha256Hash: fileDoc.sha256Hash,
          tags: fileDoc.tags,
          customMetadata: fileDoc.customMetadata,
          downloadCount: fileDoc.downloadCount,
          createdAt: fileDoc.createdAt,
          uploadedToRustFS,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Upload error:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('Error details:', errorMessage);
    return NextResponse.json(
      { error: `Upload failed: ${errorMessage}` },
      { status: 500 }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Allow': 'POST, OPTIONS',
    },
  });
}
