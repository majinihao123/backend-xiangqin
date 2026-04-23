# /migrate — 相亲手账·接口协议脚手架

用户描述一个新功能模块后，按以下固定顺序输出代码，确保后端与前端类型严格一致。

---

## 你必须完成的输出步骤（缺一不可）

### Step 1 · 数据库 SQL

追加到 `src/db/schema.sql`：
- 表名用 snake_case，必须有 `id`、`user_id`（关联 users）、`created_at`、`updated_at`
- 外键加 `ON DELETE CASCADE`
- 字段加中文 `COMMENT`

### Step 2 · Controller

新建 `src/controllers/<module>.js`：
- 每个方法只做一件事：查询 → 处理 → 返回
- 统一用 `pool.query` 操作数据库，引用 `../db`
- 文件末尾必须有 `format()` 函数，将 snake_case 字段转为 camelCase
- 错误用 `ctx.throw(状态码, '信息')`，不要 try/catch 包业务逻辑（由全局 error 中间件接管）
- 响应格式固定为 `{ code: 0, data: ... }` 或 `{ code: 0, message: '...' }`

### Step 3 · 路由 + Swagger 注释

在 `src/routes/index.js` 追加路由：
- 每条路由前写完整的 `@openapi` JSDoc 注释
- 注释格式严格遵循现有路由风格（tags / summary / requestBody / responses）
- 需鉴权的路由加 `auth` 中间件
- responses 中 $ref 必须引用 `src/swagger.js` 里已定义的 schema，新 schema 先在 swagger.js 补充

### Step 4 · Swagger Schema

如有新实体，在 `src/swagger.js` 的 `components.schemas` 中补充：
- 字段名用 camelCase（与 format() 输出一致）
- nullable 字段标注 `nullable: true`
- 枚举字段列出所有可选值

---

## 字段命名规则（协议强制）

| 层级 | 风格 | 示例 |
|------|------|------|
| 数据库列名 | snake_case | `meet_date` |
| Controller format() 输出 | camelCase | `meetDate` |
| Swagger schema 字段 | camelCase | `meetDate` |
| 前端 TypeScript 类型 | camelCase | `meetDate` |
| 前端 API 请求参数 | camelCase | `meetDate` |

---

## 输出完成后，必须提示用户

```
✅ 后端已就绪，请同步更新前端：
   1. 在 taro-xiangqin/src/types/api.ts 追加对应 TS 类型
   2. 在 taro-xiangqin/src/api/<module>.ts 追加 API 客户端
   （或直接在前端项目运行 /migrate 继续生成）
```

---

## 参考现有模式

- Controller 参考：`src/controllers/journal.js`
- 路由注释参考：`src/routes/index.js` 中 `/journals` 部分
- Schema 参考：`src/swagger.js` 中 `JournalEntry`
