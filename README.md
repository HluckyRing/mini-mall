# Mini Mall 微型电商

全栈微型电商项目，Next.js 16 App Router + Prisma + SQLite + TailwindCSS 4。

## 功能

- **商品浏览**：列表、详情、搜索、分类筛选、分页
- **用户认证**：注册、登录、登出（Better Auth）
- **购物车**：加购、数量调整、删除
- **下单**：创建订单（商品快照、库存扣减）、模拟支付、取消（恢复库存）
- **后台管理**：Dashboard 统计、商品 CRUD、分类管理、订单管理、发货
- **暗色模式**：浅色/深色/跟随系统，手动切换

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

# 安装依赖
pnpm install

# 初始化数据库 + 种子数据
pnpm db:reset

# 启动开发服务器
pnpm dev
# → http://localhost:3000
```

### 预置账号

| 角色 | 邮箱 | 密码 |
|---|---|---|
| 管理员 | admin@minimall.com | 12345678 |
| 普通用户 | test@minimall.com | 12345678 |

## 常用命令

```bash
pnpm dev          # 开发服务器
pnpm build        # 生产构建
pnpm db:push      # Schema → DB 同步
pnpm db:seed      # 运行种子脚本
pnpm db:studio    # Prisma Studio 数据库浏览器
pnpm db:reset     # 重置数据库（删库 → push → seed）
```

## 项目结构

```
src/
├── app/                  # Next.js App Router
│   ├── admin/            # 后台管理
│   ├── auth/             # 登录/注册
│   ├── cart/             # 购物车
│   ├── orders/           # 订单
│   └── products/         # 商品详情
├── components/
│   ├── admin/            # 后台组件
│   ├── shop/             # 前台业务组件
│   └── ui/               # 通用 UI 组件
└── lib/
    ├── actions/          # Server Actions
    ├── auth.ts           # Better Auth 配置
    └── utils.ts          # 工具函数
```

## 数据库设计

- 金额统一用 **Int 存储分为单位**，避免浮点精度问题
- OrderItem 存**快照**（productName/price），商品改价不影响历史订单
- CartItem `@@unique([userId, productId])`，重复加购自动合并
