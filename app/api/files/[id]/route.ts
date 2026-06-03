import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { fileModel } from '@/models/File';
import { FileMetadata, ApiErrorResponse } from '@/lib/types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<FileMetadata | ApiErrorResponse>> {
  try {
    const resolvedParams = await params;
    console.log('GET [id] route called with params:', resolvedParams);
    const { db } = await connectToDatabase();
    await fileModel.initialize(db);

    console.log('Looking for file with ID:', resolvedParams.id);
    const file = await fileModel.findById(resolvedParams.id);
    console.log('File found:', file ? 'YES' : 'NO');
    if (!file) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(file, { status: 200 });
  } catch (error) {
    console.error('Get file error:', error);
    return NextResponse.json(
      { error: 'Failed to get file' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<{ success: boolean } | ApiErrorResponse>> {
  try {
    const resolvedParams = await params;
    const { db } = await connectToDatabase();
    await fileModel.initialize(db);

    const success = await fileModel.deleteById(resolvedParams.id);
    if (!success) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Delete file error:', error);
    return NextResponse.json(
      { error: 'Failed to delete file' },
      { status: 500 }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Allow': 'GET, DELETE, OPTIONS',
    },
  });
}
