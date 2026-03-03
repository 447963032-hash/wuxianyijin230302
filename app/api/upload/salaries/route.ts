import { NextRequest, NextResponse } from 'next/server';
import { parseExcelFile, isValidExcelFile } from '@/lib/excel-parser';
import { validateAndCleanSalaries } from '@/lib/validator';
import { clearSalaries, insertSalaries } from '@/lib/supabase';
import { UploadResponse } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json<UploadResponse>({
        success: false,
        message: '请选择要上传的文件'
      }, { status: 400 });
    }

    if (!isValidExcelFile(file)) {
      return NextResponse.json<UploadResponse>({
        success: false,
        message: '请上传有效的Excel文件（.xls 或 .xlsx）'
      }, { status: 400 });
    }

    // Parse Excel file
    const data = await parseExcelFile(file);

    if (data.length === 0) {
      return NextResponse.json<UploadResponse>({
        success: false,
        message: 'Excel文件中没有数据'
      }, { status: 400 });
    }

    // Validate and clean data
    const validation = validateAndCleanSalaries(data);

    if (!validation.valid) {
      return NextResponse.json<UploadResponse>({
        success: false,
        message: '数据验证失败',
        errors: validation.errors
      }, { status: 400 });
    }

    // Clear existing data and insert new data
    await clearSalaries();
    await insertSalaries(validation.cleanedData!);

    return NextResponse.json<UploadResponse>({
      success: true,
      message: `成功上传 ${validation.cleanedData!.length} 条工资数据`,
      insertedCount: validation.cleanedData!.length
    });

  } catch (error) {
    console.error('Upload salaries error:', error);
    return NextResponse.json<UploadResponse>({
      success: false,
      message: '上传失败：' + (error as Error).message
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Use POST to upload salary data Excel file'
  });
}
