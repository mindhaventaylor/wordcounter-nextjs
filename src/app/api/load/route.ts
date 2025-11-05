import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const LoadSchema = z.object({
  id: z.string().optional(),
  limit: z.number().min(1).max(100).optional().default(50),
  offset: z.number().min(0).optional().default(0)
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, limit, offset } = LoadSchema.parse(body);

    if (id) {
      // Load specific document by ID
      // In a real application, fetch from database
      console.log('Loading specific document:', id);
      
      return NextResponse.json({
        success: true,
        document: null,
        message: 'Document not found (demo mode)'
      });
    }

    // Load all documents with pagination
    console.log('Loading documents with limit:', limit, 'offset:', offset);
    
    return NextResponse.json({
      success: true,
      documents: [],
      total: 0,
      message: 'No documents found (demo mode)'
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request parameters', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Load error:', error);
    return NextResponse.json(
      { error: 'Failed to load documents' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Validate parameters
    if (isNaN(limit) || isNaN(offset) || limit < 1 || limit > 100 || offset < 0) {
      return NextResponse.json(
        { error: 'Invalid parameters' },
        { status: 400 }
      );
    }

    console.log('Loading documents with query parameters:', { limit, offset });
    
    return NextResponse.json({
      success: true,
      documents: [],
      total: 0,
      limit,
      offset,
      message: 'No documents found (demo mode)'
    });

  } catch (error) {
    console.error('Load error:', error);
    return NextResponse.json(
      { error: 'Failed to load documents' },
      { status: 500 }
    );
  }
}