import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { fileModel } from '@/models/File';
import { FileListResponse, ApiErrorResponse, SearchFiltersType, transformMongoFile } from '@/lib/types';

export async function POST(request: NextRequest): Promise<NextResponse<FileListResponse | ApiErrorResponse>> {
  try {
    const { db } = await connectToDatabase();
    await fileModel.initialize(db);

    const body = (await request.json()) as SearchFiltersType;

    const {
      query = '',
      tags = [],
      customMetadata = {},
      limit = 50,
      skip = 0,
    } = body;

    // Validar parámetros
    const parsedLimit = Math.min(Math.max(parseInt(String(limit)) || 50, 1), 100);
    const parsedSkip = Math.max(parseInt(String(skip)) || 0, 0);

    // Buscar en MongoDB
    const { files, total } = await fileModel.search(
      query || undefined,
      tags.length > 0 ? tags : undefined,
      Object.keys(customMetadata).length > 0 ? customMetadata : undefined,
      parsedLimit,
      parsedSkip
    );

    return NextResponse.json(
      {
        files: files.map(transformMongoFile),
        total,
        hasMore: parsedSkip + files.length < total,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Search failed' },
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
