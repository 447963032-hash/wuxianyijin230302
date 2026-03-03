# 五险一金计算器

根据员工工资数据和城市社保标准，计算公司应缴纳的社保公积金费用的Web应用。

## 功能特点

- 支持多城市社保标准
- Excel文件数据上传
- 完整的数据验证
- 自动计算缴纳基数和公司应缴金额
- 结果展示和导出

## 技术栈

- **前端框架**: Next.js (App Router)
- **UI/样式**: Tailwind CSS
- **数据库/后端**: Supabase (PostgreSQL)
- **Excel处理**: xlsx / sheetjs

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.local.example` 为 `.env.local`，并填入你的 Supabase 配置：

```bash
cp .env.local.example .env.local
```

编辑 `.env.local`：

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. 创建数据库表

在 Supabase SQL 编辑器中执行以下 SQL：

```sql
-- 创建城市标准表
CREATE TABLE IF NOT EXISTS cities (
  id SERIAL PRIMARY KEY,
  city_name TEXT NOT NULL,
  year TEXT NOT NULL,
  base_min INTEGER NOT NULL,
  base_max INTEGER NOT NULL,
  rate NUMERIC(5, 4) NOT NULL
);

-- 创建员工工资表
CREATE TABLE IF NOT EXISTS salaries (
  id SERIAL PRIMARY KEY,
  employee_id TEXT NOT NULL,
  employee_name TEXT NOT NULL,
  month TEXT NOT NULL,
  salary_amount INTEGER NOT NULL
);

-- 创建计算结果表
CREATE TABLE IF NOT EXISTS results (
  id SERIAL PRIMARY KEY,
  employee_name TEXT NOT NULL,
  city_name TEXT NOT NULL,
  avg_salary NUMERIC(10, 2) NOT NULL,
  contribution_base NUMERIC(10, 2) NOT NULL,
  company_fee NUMERIC(10, 2) NOT NULL,
  calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 可选：添加索引以提高性能
CREATE INDEX IF NOT EXISTS idx_cities_name ON cities(city_name);
CREATE INDEX IF NOT EXISTS idx_salaries_employee ON salaries(employee_name);
CREATE INDEX IF NOT EXISTS idx_salaries_month ON salaries(month);
CREATE INDEX IF NOT EXISTS idx_results_city ON results(city_name);
```

### 4. 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

## Excel 文件格式

### 城市标准文件 (cities.xlsx)

| 列名 | 说明 | 示例 |
|------|------|------|
| city_name | 城市名称 | 佛山 |
| year | 年份 | 2024 |
| base_min | 社保基数下限 | 4546 |
| base_max | 社保基数上限 | 26421 |
| rate | 综合缴纳比例 | 0.15 |

### 员工工资文件 (salaries.xlsx)

| 列名 | 说明 | 示例 |
|------|------|------|
| employee_id | 员工工号 | 1 |
| employee_name | 员工姓名 | 张三 |
| month | 年份月份 (YYYYMM) | 202401 |
| salary_amount | 工资金额 | 30000 |

## 计算逻辑

1. 从工资表中读取所有数据
2. 按员工分组，计算每位员工的月平均工资
3. 将平均工资与城市基数上下限比较，确定缴纳基数
4. 计算公司应缴金额 = 缴纳基数 × 缴纳比例

## 项目结构

```
wuxianyijin260302/
├── app/                    # Next.js App Router
│   ├── page.tsx           # 主页
│   ├── upload/            # 上传页面
│   ├── results/           # 结果页面
│   └── api/               # API 路由
├── components/            # React 组件
├── lib/                   # 工具函数
│   ├── supabase.ts       # 数据库客户端
│   ├── calculator.ts     # 计算逻辑
│   ├── validator.ts      # 数据验证
│   └── excel-parser.ts   # Excel 解析
└── types.ts              # TypeScript 类型定义
```

## API 端点

- `POST /api/upload/cities` - 上传城市数据
- `POST /api/upload/salaries` - 上传工资数据
- `POST /api/calculate` - 执行计算
- `GET /api/results` - 获取计算结果
- `GET /api/cities` - 获取城市列表
