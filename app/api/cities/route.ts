import { NextResponse } from 'next/server';
import { getAllCities } from '@/lib/supabase';
import { City } from '@/lib/types';

export async function GET() {
  try {
    const cities = await getAllCities();

    return NextResponse.json<{
      success: boolean;
      data: City[];
      count: number;
    }>({
      success: true,
      data: cities,
      count: cities.length
    });

  } catch (error) {
    console.error('Get cities error:', error);
    return NextResponse.json({
      success: false,
      message: '获取城市列表失败：' + (error as Error).message,
      data: [],
      count: 0
    }, { status: 500 });
  }
}
