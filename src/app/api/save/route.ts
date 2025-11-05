import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const SaveSchema = z.object({
  text: z.string().min(1),
  analysis: z.object({
    statistics: z.object({
      wordCount: z.number(),
      sentenceCount: z.number(),
      paragraphCount: z.number(),
      charCount: z.number(),
      charCountNoSpaces: z.number(),
      readingTime: z.object({
        text: z.string(),
        time: z.number(),
        words: z.number()
      })
    }),
    keywordDensity: z.array(z.object({
      word: z.string(),
      count: z.number(),
      density: z.string()
    })),
    grammarIssues: z.array(z.any()),
    platformLimits: z.any(),
    suggestions: z.array(z.string())
  }),
  title: z.string().optional(),
  createdAt: z.string().optional()
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = SaveSchema.parse(body);

    // In a real application, you would save to a database
    // For this demo, we'll store in memory/file
    const id = `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const document = {
      id,
      ...validatedData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Store in localStorage equivalent (simulated for API)
    // In production, this would be a database operation
    console.log('Saving document:', document);

    return NextResponse.json({
      success: true,
      document,
      message: 'Document saved successfully'
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Save error:', error);
    return NextResponse.json(
      { error: 'Failed to save document' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id) {
      // In a real application, fetch from database
      // For demo, return mock data
      return NextResponse.json({
        success: true,
        document: null,
        message: 'Document not found (demo mode)'
      });
    }

    // Return list of saved documents
    return NextResponse.json({
      success: true,
      documents: [],
      message: 'No saved documents (demo mode)'
    });

  } catch (error) {
    console.error('Load error:', error);
    return NextResponse.json(
      { error: 'Failed to load documents' },
      { status: 500 }
    );
  }
}