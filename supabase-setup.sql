-- =====================================================
-- 五险一金计算器 - Supabase 数据库设置脚本
-- =====================================================
-- 在 Supabase 的 SQL 编辑器中执行此脚本
-- =====================================================

-- 创建城市标准表
CREATE TABLE IF NOT EXISTS cities (
  id SERIAL PRIMARY KEY,
  city_name TEXT NOT NULL,
  year TEXT NOT NULL,
  base_min INTEGER NOT NULL CHECK (base_min > 0),
  base_max INTEGER NOT NULL CHECK (base_max > 0),
  rate NUMERIC(5, 4) NOT NULL CHECK (rate > 0 AND rate <= 1)
);

-- 添加注释
COMMENT ON TABLE cities IS '城市社保标准表';
COMMENT ON COLUMN cities.city_name IS '城市名称';
COMMENT ON COLUMN cities.year IS '标准年份（YYYY格式）';
COMMENT ON COLUMN cities.base_min IS '社保基数下限';
COMMENT ON COLUMN cities.base_max IS '社保基数上限';
COMMENT ON COLUMN cities.rate IS '综合缴纳比例（如0.15表示15%）';

-- 创建员工工资表
CREATE TABLE IF NOT EXISTS salaries (
  id SERIAL PRIMARY KEY,
  employee_id TEXT NOT NULL,
  employee_name TEXT NOT NULL,
  month TEXT NOT NULL CHECK (month ~ '^\d{6}$'),
  salary_amount NUMERIC(12, 2) NOT NULL CHECK (salary_amount > 0)
);

COMMENT ON TABLE salaries IS '员工工资表';
COMMENT ON COLUMN salaries.employee_id IS '员工工号';
COMMENT ON COLUMN salaries.employee_name IS '员工姓名';
COMMENT ON COLUMN salaries.month IS '年份月份（YYYYMM格式）';
COMMENT ON COLUMN salaries.salary_amount IS '工资金额';

-- 创建计算结果表
CREATE TABLE IF NOT EXISTS results (
  id SERIAL PRIMARY KEY,
  employee_name TEXT NOT NULL,
  city_name TEXT NOT NULL,
  avg_salary NUMERIC(12, 2) NOT NULL,
  contribution_base NUMERIC(12, 2) NOT NULL,
  company_fee NUMERIC(12, 2) NOT NULL,
  calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE results IS '计算结果表';
COMMENT ON COLUMN results.employee_name IS '员工姓名';
COMMENT ON COLUMN results.city_name IS '计算使用的城市';
COMMENT ON COLUMN results.avg_salary IS '员工月平均工资';
COMMENT ON COLUMN results.contribution_base IS '最终缴纳基数';
COMMENT ON COLUMN results.company_fee IS '公司应缴纳金额';
COMMENT ON COLUMN results.calculated_at IS '计算时间';

-- 创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_cities_name ON cities(city_name);
CREATE INDEX IF NOT EXISTS idx_cities_year ON cities(year);
CREATE INDEX IF NOT EXISTS idx_salaries_employee ON salaries(employee_name);
CREATE INDEX IF NOT EXISTS idx_salaries_id ON salaries(employee_id);
CREATE INDEX IF NOT EXISTS idx_salaries_month ON salaries(month);
CREATE INDEX IF NOT EXISTS idx_results_city ON results(city_name);
CREATE INDEX IF NOT EXISTS idx_results_employee ON results(employee_name);
CREATE INDEX IF NOT EXISTS idx_results_calculated_at ON results(calculated_at);

-- 启用行级安全策略（RLS）- 可选
-- ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE salaries ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE results ENABLE ROW LEVEL SECURITY;

-- 允许所有操作（开发环境）
-- CREATE POLICY "Allow all access" ON cities FOR ALL USING (true);
-- CREATE POLICY "Allow all access" ON salaries FOR ALL USING (true);
-- CREATE POLICY "Allow all access" ON results FOR ALL USING (true);

-- 插入示例数据（可选）
-- INSERT INTO cities (city_name, year, base_min, base_max, rate) VALUES
-- ('佛山', '2024', 4546, 26421, 0.14);

-- INSERT INTO salaries (employee_id, employee_name, month, salary_amount) VALUES
-- ('1', '张三', '202401', 30000),
-- ('1', '张三', '202402', 29000),
-- ('2', '李四', '202401', 15000),
-- ('2', '李四', '202402', 14000);
