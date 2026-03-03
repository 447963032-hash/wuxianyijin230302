import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables. Please check .env.local');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database table names
export const TABLES = {
  CITIES: 'cities',
  SALARIES: 'salaries',
  RESULTS: 'results',
} as const;

// Helper functions for database operations

// Cities table operations
export async function getAllCities() {
  const { data, error } = await supabase
    .from(TABLES.CITIES)
    .select('*')
    .order('city_name', { ascending: true });

  if (error) throw error;
  return data;
}

export async function getCityByName(cityName: string) {
  const { data, error } = await supabase
    .from(TABLES.CITIES)
    .select('*')
    .eq('city_name', cityName)
    .single();

  if (error) throw error;
  return data;
}

export async function insertCity(city: any) {
  const { data, error } = await supabase
    .from(TABLES.CITIES)
    .insert(city)
    .select();

  if (error) throw error;
  return data;
}

export async function insertCities(cities: any[]) {
  const { data, error } = await supabase
    .from(TABLES.CITIES)
    .insert(cities)
    .select();

  if (error) throw error;
  return data;
}

export async function clearCities() {
  const { error } = await supabase
    .from(TABLES.CITIES)
    .delete()
    .neq('id', 0); // Delete all rows

  if (error) throw error;
}

// Salaries table operations
export async function getAllSalaries() {
  const { data, error } = await supabase
    .from(TABLES.SALARIES)
    .select('*')
    .order('employee_name', { ascending: true });

  if (error) throw error;
  return data;
}

export async function getSalariesByEmployee(employeeName: string) {
  const { data, error } = await supabase
    .from(TABLES.SALARIES)
    .select('*')
    .eq('employee_name', employeeName);

  if (error) throw error;
  return data;
}

export async function insertSalary(salary: any) {
  const { data, error } = await supabase
    .from(TABLES.SALARIES)
    .insert(salary)
    .select();

  if (error) throw error;
  return data;
}

export async function insertSalaries(salaries: any[]) {
  const { data, error } = await supabase
    .from(TABLES.SALARIES)
    .insert(salaries)
    .select();

  if (error) throw error;
  return data;
}

export async function clearSalaries() {
  const { error } = await supabase
    .from(TABLES.SALARIES)
    .delete()
    .neq('id', 0); // Delete all rows

  if (error) throw error;
}

// Results table operations
export async function getAllResults() {
  const { data, error } = await supabase
    .from(TABLES.RESULTS)
    .select('*')
    .order('employee_name', { ascending: true });

  if (error) throw error;
  return data;
}

export async function insertResult(result: any) {
  const { data, error } = await supabase
    .from(TABLES.RESULTS)
    .insert(result)
    .select();

  if (error) throw error;
  return data;
}

export async function insertResults(results: any[]) {
  const { data, error } = await supabase
    .from(TABLES.RESULTS)
    .insert(results)
    .select();

  if (error) throw error;
  return data;
}

export async function clearResults() {
  const { error } = await supabase
    .from(TABLES.RESULTS)
    .delete()
    .neq('id', 0); // Delete all rows

  if (error) throw error;
}

// Get unique city names from database
export async function getCityNames() {
  const cities = await getAllCities();
  return [...new Set(cities.map(c => c.city_name))];
}
