import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { fileModel } from '@/models/File';
import { FileListResponse, ApiErrorResponse, transformMongoFile } from '@/lib/types';

export async function GET(request: NextRequest): Promise<NextResponse<FileListResponse | ApiErrorResponse>> {
  try {
    const { db } = await connectToDatabase();
    await fileModel.initialize(db);

    // Obtener parámetros de paginación
    const searchParams = request.nextUrl.searchParams;
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '50'), 1), 100);
    const skip = Math.max(parseInt(searchParams.get('skip') || '0'), 0);

    // Obtener archivos
    const files = await fileModel.findAll(limit, skip);
    const total = await fileModel.getTotalCount();

    return NextResponse.json(
      {
        files: files.map(transformMongoFile),
        total,
        hasMore: skip + files.length < total,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('List files error:', error);
    return NextResponse.json(
      { error: 'Failed to list files' },
      { status: 500 }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Allow': 'GET, OPTIONS',
    },
  });
}
