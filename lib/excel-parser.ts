import * as XLSX from 'xlsx';

/**
 * Parse Excel file and return all data as JSON (Server-side compatible)
 * @param file The Excel file to parse
 * @returns Array of objects representing the Excel rows
 */
export async function parseExcelFile(file: File | Blob): Promise<any[]> {
  try {
    // Use arrayBuffer() instead of FileReader for server-side compatibility
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'buffer' });

    // Get first sheet
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    // Convert to JSON
    const jsonData = XLSX.utils.sheet_to_json(worksheet, {
      defval: null, // Use null for empty cells
      raw: false,   // Get formatted values
    });

    return jsonData;
  } catch (error) {
    throw new Error('Excel文件解析失败：' + (error as Error).message);
  }
}

/**
 * Check if a file is a valid Excel file
 * @param file The file to check
 * @returns True if valid Excel file
 */
export function isValidExcelFile(file: File): boolean {
  const validTypes = [
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/octet-stream'
  ];

  const validExtensions = ['.xls', '.xlsx'];

  const validType = validTypes.includes(file.type);
  const validExtension = validExtensions.some(ext =>
    file.name.toLowerCase().endsWith(ext)
  );

  return validType || validExtension;
}

/**
 * Get sheet names from an Excel file (Server-side compatible)
 * @param file The Excel file
 * @returns Array of sheet names
 */
export async function getSheetNames(file: File | Blob): Promise<string[]> {
  try {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    return workbook.SheetNames;
  } catch (error) {
    throw new Error('无法读取工作表名称');
  }
}

/**
 * Parse a specific sheet from Excel file (Server-side compatible)
 * @param file The Excel file
 * @param sheetName The name of the sheet to parse
 * @returns Array of objects representing the sheet rows
 */
export async function parseSpecificSheet(file: File | Blob, sheetName: string): Promise<any[]> {
  try {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'buffer' });

    if (!workbook.SheetNames.includes(sheetName)) {
      throw new Error(`工作表 "${sheetName}" 不存在`);
    }

    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, {
      defval: null,
      raw: false,
    });

    return jsonData;
  } catch (error) {
    throw new Error('Excel文件解析失败');
  }
}

/**
 * Export data to Excel file
 * @param data The data to export
 * @param filename The name of the file to download
 */
export function exportToExcel(data: any[], filename: string): void {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
  XLSX.writeFile(workbook, filename);
}
