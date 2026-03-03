import { NextRequest, NextResponse } from 'next/server';
import { executeCalculation } from '@/lib/calculator';
import { getCityByName } from '@/lib/supabase';
import { CalculateResponse } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { cityName } = body;

    if (!cityName || typeof cityName !== 'string' || cityName.trim() === '') {
      return NextResponse.json<CalculateResponse>({
        success: false,
        message: '请选择城市'
      }, { status: 400 });
    }

    // Check if city exists in database
    try {
      await getCityByName(cityName.trim());
    } catch (error) {
      return NextResponse.json<CalculateResponse>({
        success: false,
        message: `城市 "${cityName}" 在数据库中不存在，请先上传该城市的数据`
      }, { status: 404 });
    }

    // Execute calculation
    const resultCount = await executeCalculation(cityName.trim());

    return NextResponse.json<CalculateResponse>({
      success: true,
      message: `计算完成，共 ${resultCount} 条结果`
    });

  } catch (error) {
    console.error('Calculation error:', error);
    return NextResponse.json<CalculateResponse>({
      success: false,
      message: '计算失败：' + (error as Error).message
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Use POST to calculate contributions. Provide { cityName: "city name" } in request body.'
  });
}
