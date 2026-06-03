import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { generatePresignedUrl } from '@/lib/s3';
import { fileModel } from '@/models/File';
import { PresignedUrlResponse, ApiErrorResponse } from '@/lib/types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<PresignedUrlResponse | ApiErrorResponse>> {
  try {
    const resolvedParams = await params;
    const { db } = await connectToDatabase();
    await fileModel.initialize(db);

    // Buscar archivo
    const file = await fileModel.findById(resolvedParams.id);
    if (!file) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }

    // Incrementar contador de descargas
    await fileModel.incrementDownloadCount(resolvedParams.id);

    // Generar presigned URL (válida 15 minutos)
    const presignedUrl = await generatePresignedUrl(file.s3Key, 900);

    return NextResponse.json(
      {
        url: presignedUrl,
        expiresIn: 900,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Presigned URL generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate download link' },
      { status: 500 }
    );
  }
}
