'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { City, ValidationError } from '@/lib/types';

interface UploadState {
  loading: boolean;
  error: string | null;
  success: string | null;
  cities: City[];
  selectedCity: string;
}

interface UploadProgress {
  cities: boolean;
  salaries: boolean;
  calculating: boolean;
}

export default function UploadPage() {
  const [state, setState] = useState<UploadState>({
    loading: false,
    error: null,
    success: null,
    cities: [],
    selectedCity: '',
  });

  const [progress, setProgress] = useState<UploadProgress>({
    cities: false,
    salaries: false,
    calculating: false,
  });

  useEffect(() => {
    fetchCities();
  }, []);

  const fetchCities = async () => {
    try {
      const response = await fetch('/api/cities');
      const data = await response.json();

      if (data.success) {
        setState(prev => ({ ...prev, cities: data.data }));
      }
    } catch (error) {
      console.error('Failed to fetch cities:', error);
    }
  };

  const handleCityUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setState(prev => ({ ...prev, loading: true, error: null, success: null }));
    setProgress(prev => ({ ...prev, cities: true }));

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload/cities', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setState(prev => ({
          ...prev,
          success: `城市数据上传成功！${data.message}`,
          loading: false,
        }));
        await fetchCities(); // Refresh city list
      } else {
        const errorMsg = data.errors
          ? `验证失败：\n${data.errors.map((e: ValidationError) =>
              `第${e.row}行 ${e.field}: ${e.message}`
            ).join('\n')}`
          : data.message;
        setState(prev => ({
          ...prev,
          error: errorMsg,
          loading: false,
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: '上传失败：' + (error as Error).message,
        loading: false,
      }));
    } finally {
      setProgress(prev => ({ ...prev, cities: false }));
    }
    // Reset file input
    e.target.value = '';
  };

  const handleSalaryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setState(prev => ({ ...prev, loading: true, error: null, success: null }));
    setProgress(prev => ({ ...prev, salaries: true }));

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload/salaries', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setState(prev => ({
          ...prev,
          success: `工资数据上传成功！${data.message}`,
          loading: false,
        }));
      } else {
        const errorMsg = data.errors
          ? `验证失败：\n${data.errors.map((e: ValidationError) =>
              `第${e.row}行 ${e.field}: ${e.message}`
            ).join('\n')}`
          : data.message;
        setState(prev => ({
          ...prev,
          error: errorMsg,
          loading: false,
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: '上传失败：' + (error as Error).message,
        loading: false,
      }));
    } finally {
      setProgress(prev => ({ ...prev, salaries: false }));
    }
    e.target.value = '';
  };

  const handleCalculate = async () => {
    if (!state.selectedCity) {
      setState(prev => ({ ...prev, error: '请先选择城市' }));
      return;
    }

    setState(prev => ({ ...prev, loading: true, error: null, success: null }));
    setProgress(prev => ({ ...prev, calculating: true }));

    try {
      const response = await fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cityName: state.selectedCity }),
      });

      const data = await response.json();

      if (data.success) {
        setState(prev => ({
          ...prev,
          success: `${data.message} 已跳转到结果页面。`,
          loading: false,
        }));
        setTimeout(() => {
          window.location.href = '/results';
        }, 1000);
      } else {
        setState(prev => ({
          ...prev,
          error: data.message,
          loading: false,
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: '计算失败：' + (error as Error).message,
        loading: false,
      }));
    } finally {
      setProgress(prev => ({ ...prev, calculating: false }));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4"
          >
            <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            返回首页
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">数据上传</h1>
          <p className="text-gray-600 mt-2">上传城市标准和员工工资数据，然后执行计算</p>
        </div>

        <div className="max-w-3xl mx-auto space-y-6">
          {/* City Upload Section */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">1. 上传城市标准数据</h2>
            <p className="text-sm text-gray-600 mb-4">
              上传包含城市社保标准的 Excel 文件（cities.xlsx）
            </p>
            <div className="flex items-center gap-4">
              <label className="flex-1">
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleCityUpload}
                  disabled={state.loading}
                  className="hidden"
                  id="city-file-input"
                />
                <div className="flex items-center justify-center px-6 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
                  <svg className="h-5 w-5 text-gray-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <span className="text-sm text-gray-600">
                    {progress.cities ? '上传中...' : '选择 Excel 文件'}
                  </span>
                </div>
              </label>
            </div>
            {state.cities.length > 0 && (
              <p className="mt-3 text-sm text-green-600">
                当前已有 {state.cities.length} 个城市的数据
              </p>
            )}
          </div>

          {/* Salary Upload Section */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">2. 上传员工工资数据</h2>
            <p className="text-sm text-gray-600 mb-4">
              上传包含员工工资的 Excel 文件（salaries.xlsx）
            </p>
            <div className="flex items-center gap-4">
              <label className="flex-1">
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleSalaryUpload}
                  disabled={state.loading}
                  className="hidden"
                  id="salary-file-input"
                />
                <div className="flex items-center justify-center px-6 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
                  <svg className="h-5 w-5 text-gray-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <span className="text-sm text-gray-600">
                    {progress.salaries ? '上传中...' : '选择 Excel 文件'}
                  </span>
                </div>
              </label>
            </div>
          </div>

          {/* Calculate Section */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">3. 执行计算</h2>
            <p className="text-sm text-gray-600 mb-4">
              选择城市并计算公司应缴纳的社保公积金
            </p>
            <div className="space-y-4">
              <div>
                <label htmlFor="city-select" className="block text-sm font-medium text-gray-700 mb-2">
                  选择城市
                </label>
                <select
                  id="city-select"
                  value={state.selectedCity}
                  onChange={(e) => setState(prev => ({ ...prev, selectedCity: e.target.value }))}
                  disabled={state.loading || state.cities.length === 0}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                >
                  <option value="">-- 请选择城市 --</option>
                  {state.cities.map((city) => (
                    <option key={city.id} value={city.city_name}>
                      {city.city_name} ({city.year}年)
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={handleCalculate}
                disabled={state.loading || !state.selectedCity}
                className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {progress.calculating ? '计算中...' : '执行计算'}
              </button>
            </div>
          </div>

          {/* Status Messages */}
          {state.error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex">
                <svg className="h-5 w-5 text-red-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <pre className="text-sm text-red-700 whitespace-pre-wrap font-sans">{state.error}</pre>
              </div>
            </div>
          )}

          {state.success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex">
                <svg className="h-5 w-5 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <p className="text-sm text-green-700">{state.success}</p>
              </div>
            </div>
          )}

          {/* Excel Format Help */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Excel 文件格式说明</h3>
            <div className="space-y-3 text-sm text-gray-600">
              <div>
                <p className="font-medium text-gray-700">城市标准文件 (cities.xlsx):</p>
                <p>city_name, year, base_min, base_max, rate</p>
              </div>
              <div>
                <p className="font-medium text-gray-700">员工工资文件 (salaries.xlsx):</p>
                <p>employee_id, employee_name, month, salary_amount</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
