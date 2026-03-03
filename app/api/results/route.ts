import { NextResponse } from 'next/server';
import { getAllResults } from '@/lib/supabase';
import { Result } from '@/lib/types';

export async function GET() {
  try {
    const results = await getAllResults();

    return NextResponse.json<{
      success: boolean;
      data: Result[];
      count: number;
    }>({
      success: true,
      data: results,
      count: results.length
    });

  } catch (error) {
    console.error('Get results error:', error);
    return NextResponse.json({
      success: false,
      message: '获取结果失败：' + (error as Error).message,
      data: [],
      count: 0
    }, { status: 500 });
  }
}
