# Mini Mall 微型电商

全栈微型电商项目，Next.js 16 App Router + Prisma + SQLite + TailwindCSS 4。

## 功能

- **商品浏览**：列表、详情、搜索、分类筛选、分页
- **用户系统**：注册、登录、登出、个人信息页
- **购物车**：加购、数量调整、删除（库存上限校验）
- **下单**：创建订单（商品快照、库存扣减）、模拟支付、取消（恢复库存）、发货
- **后台管理**：Dashboard 统计、商品 CRUD、分类管理、订单管理、骨架屏加载
- **暗色模式**：浅色/深色/跟随系统三档切换

## 技术栈

| 技术 | 用途 |
|---|---|
| Next.js 16.3 | 全栈框架（App Router + Server Actions） |
| TypeScript 5.8 | 类型安全（strict 模式） |
| Prisma 5.22 | ORM |
| SQLite | 数据库（文件存储，零配置） |
| TailwindCSS 4.3 | 样式（CSS-first 配置） |
| Better Auth 1.6 | 认证 |
| Zod 3.24 | 输入校验 |

## 快速开始

```bash
# 环境要求：Node.js 22 LTS + pnpm

# 配置环境变量（缺失会导致登录失败，生产模式下全站 500）
cp .env.example .env
# 然后编辑 .env，填入 BETTER_AUTH_SECRET：
#   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# 安装依赖（postinstall 会自动执行 prisma generate 生成 Prisma Client）
pnpm install

# 初始化数据库 + 种子数据
pnpm db:reset

# 启动开发服务器
pnpm dev
# → http://localhost:3000
```

### 环境变量

| 变量 | 必填 | 说明 |
|---|---|---|
| `BETTER_AUTH_SECRET` | ✅ | 认证密钥。**生产环境缺失时 `pnpm start` 会直接抛 BetterAuthError，所有路由返回 500** |
| `BETTER_AUTH_URL` | 建议 | 服务端 baseURL，默认 `http://localhost:3000` |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | 建议 | 客户端 baseURL，构建时内联进产物；换端口/域名后需重新 build，否则登录会静默失败 |

参考 `.env.example`。真实 `.env` 已被 `.gitignore` 忽略，不要提交。

### 预置账号

| 角色 | 邮箱 | 密码 |
|---|---|---|
| 管理员 | admin@minimall.com | 12345678 |
| 普通用户 | test@minimall.com | 12345678 |

## 常用命令

```bash
pnpm dev          # 开发服务器
pnpm build        # 生产构建
pnpm test         # 单元/集成测试（node:test，使用临时 SQLite 库）
pnpm lint         # ESLint
pnpm db:push      # Schema → DB 同步
pnpm db:seed      # 运行种子脚本
pnpm db:studio    # Prisma Studio 数据库浏览器
pnpm db:reset     # 重置数据库（删库 → push → seed）
```

## 项目结构

```
src/
├── app/                  # Next.js App Router
│   ├── (shop)/           # 前台路由组（首页/登录/注册/购物车/订单/个人/商品详情）
│   ├── admin/            # 后台管理
│   └── api/auth/         # Better Auth API 路由
├── components/
│   ├── admin/            # 后台组件（侧边栏、表单、删除按钮）
│   ├── shop/             # 前台业务组件（Header、商品卡片、购物车等）
│   └── ui/               # 通用 UI 组件（按钮、输入框、分页、SafeImage 等）
└── lib/
    ├── actions/          # Server Actions（鉴权 + 缓存刷新 + 错误包装）
    ├── services/         # 业务逻辑（不依赖 Next 上下文，可直接测试）
    ├── auth.ts           # Better Auth 服务端配置
    ├── auth-client.ts    # Better Auth 客户端 hooks
    ├── prisma.ts         # Prisma Client 单例
    ├── utils.ts          # 工具函数
    └── validations.ts    # Zod schemas
test/
└── db.ts                 # 测试用临时 SQLite 库脚手架
```

## 测试

业务逻辑放在 `src/lib/services/`，不依赖 `next/headers` / `next/cache`，因此可以直接用临时数据库跑：

```bash
pnpm test     # node:test + tsx，零额外依赖
```

每个用例会新建 `prisma/.test-<uuid>.db` 并自动清理，**不会碰 `prisma/dev.db`**。
覆盖重点是事务类逻辑（下单扣库存、库存不足回滚、取消订单恢复库存）。

## 数据库设计

- 金额统一用 **Int 存储分为单位**，避免浮点精度问题
- OrderItem 存**快照**（productName/price），商品改价不影响历史订单
- CartItem `@@unique([userId, productId])`，重复加购自动合并
