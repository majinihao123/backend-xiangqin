# 相亲手账 · 后端

微信小程序「相亲手账」的 Koa.js 后端服务，提供用户认证与相亲记录管理接口。

## 技术栈

- **运行时**：Node.js
- **框架**：Koa 2 + @koa/router + koa-bodyparser
- **数据库**：MySQL（mysql2）
- **认证**：JWT（jsonwebtoken）
- **文档**：Swagger UI（koa2-swagger-ui + swagger-jsdoc）
- **开发**：nodemon

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env
```

编辑 `.env`，填写数据库连接信息和 JWT 密钥：

```
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=xiangqin

JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=30d
```

### 3. 初始化数据库

```bash
mysql -u root -p < src/db/schema.sql
```

### 4. 启动服务

```bash
# 开发模式（热重载）
npm run dev

# 生产模式
npm start
```

服务默认运行在 `http://localhost:3000`。

## 项目结构

```
src/
├── app.js                # 入口，Koa 实例与路由挂载
├── db/
│   ├── index.js          # MySQL 连接池
│   └── schema.sql        # 建表语句
├── middleware/
│   ├── auth.js           # JWT 鉴权中间件
│   └── error.js          # 统一错误处理
└── controllers/
    ├── user.js           # 用户：登录、初始化身份、个人信息
    └── journal.js        # 相亲记录：增删改查
```

## 数据库设计

### `users` 用户表

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT PK | 自增主键 |
| openid | VARCHAR(100) | 微信 openid（唯一） |
| owner_chengwei | ENUM | 用户身份：female / male / other |
| owner_name | VARCHAR(50) | 用户昵称 |

### `journals` 相亲记录表

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT PK | 自增主键 |
| user_id | INT FK | 关联用户 |
| chengwei_id | VARCHAR(20) | 称谓 ID（哥哥/弟弟等） |
| name | VARCHAR(50) | 对方名字 |
| age | INT | 年龄 |
| meet_date | DATE | 见面日期 |
| notes | TEXT | 备注 |
| tags | JSON | 标签数组 |
| rating | TINYINT | 评分 1-5 |

## API 概览

所有需要鉴权的接口须在请求头携带 `Authorization: Bearer <token>`。

### 用户

| 方法 | 路径 | 说明 | 鉴权 |
|---|---|---|---|
| POST | `/api/user/login` | 登录/注册（传 openid） | 否 |
| POST | `/api/user/init` | 初始化身份 | 是 |
| GET | `/api/user/profile` | 获取个人信息 | 是 |
| PUT | `/api/user/profile` | 更新昵称 | 是 |

### 相亲记录

| 方法 | 路径 | 说明 | 鉴权 |
|---|---|---|---|
| GET | `/api/journals` | 列表（分页、排序） | 是 |
| GET | `/api/journals/:id` | 单条详情 | 是 |
| POST | `/api/journals` | 新建记录 | 是 |
| PUT | `/api/journals/:id` | 更新记录 | 是 |
| DELETE | `/api/journals/:id` | 删除记录 | 是 |

#### 列表查询参数

| 参数 | 默认值 | 可选值 |
|---|---|---|
| page | 1 | 页码 |
| pageSize | 20 | 每页条数 |
| sort | created_at | `created_at` / `meet_date` / `rating` |

### 统一响应格式

```json
{ "code": 0, "data": {} }
{ "code": 0, "message": "操作成功" }
```

错误时 HTTP 状态码非 2xx，body 包含 `message` 字段。
