# Mini Mall

微型电商项目，全栈 Next.js 16 App Router。

## 技术栈

| 技术 | 版本 | 用途 |
| --- | --- | --- |
| Next.js | 16.3 (App Router) | 全栈框架，Server Components + Server Actions |
| React | 19.2 | UI |
| TypeScript | 5.8 | 类型 |
| Prisma | 5.22 | ORM |
| SQLite | 文件存储 | 数据库，零配置 |
| TailwindCSS | 4.3 | CSS-first 配置（`@import "tailwindcss"` + `@theme` 指令，无 tailwind.config.ts） |
| Better Auth | 1.6 | 认证（Credentials Provider + Prisma adapter） |
| bcryptjs | 3.0 | 密码哈希 |
| Zod | 3.24 | 输入校验 |
| tsx | 4.x | 运行 seed 脚本 |
| pnpm | 11 | 包管理 |

## 编码约定

- **TypeScript 严格模式**：`strict: true`，禁止隐式 any，类型必须显式
- **UI 文案用中文**：按钮、标签、提示、错误信息等面向用户的文字一律简体中文
- **代码注释用中文**：函数说明、业务逻辑注解使用中文；变量名、函数名、API 路由保持英文

## 工作流程铁律（血的教训）

**先验证再写代码，绝不一口气写完再调试。**

集成新库（如 Better Auth）时的强制流程：

1. **最小可用原型**：先写一个最小配置文件 + curl 验证端点可用，确认 API 签名正确
2. **逐个增量**：每加一个新文件/组件，立刻验证它能跑，再写下一个
3. **禁止批量**：绝不同时创建 8 个文件再回头调试——踩坑循环一次就够了

具体做法：
- 引入第三方库 → 先用 curl/浏览器验证 API 端点存在且返回正确
- 写 Server Action → 先用 curl 调用验证返回格式 → 再写调用它的 Client Component
- 写页面 → 先确认数据流（route → action → DB）每条链路独立能跑 → 再组装

**Why:** 第 3 步（Better Auth）踩了 6 个坑，根因全是"先写代码再验证"：API 签名不对、密码存储位置猜错、哈希算法不兼容。每次修复都要重启 dev server 等编译，循环七八次。如果先花 5 分钟用 curl 验证最小配置可用，这些坑一个都不会踩。

## 环境

- Node.js 22 LTS（`.nvmrc`；Next.js 16 要求 ≥ 20）
- 用 Turbopack 时偶发 TW4 arbitrary value 不生效，`dev` / `build` scripts 已加 `--webpack` 兜底
- **环境变量**：复制 `.env.example` 为 `.env` 并填 `BETTER_AUTH_SECRET`（缺失时 `pnpm start` 直接抛 BetterAuthError、全站 500，dev 下仅警告）
- **baseURL 坑**：`BETTER_AUTH_URL` / `NEXT_PUBLIC_BETTER_AUTH_URL` 默认写死 `http://localhost:3000`，换端口或换域名必须同步修改；后者是构建时内联，改完要重新 `build`，否则登录会静默失败（服务端连日志都没有）
- `pnpm install` 的 `postinstall` 会自动执行 `prisma generate`，新环境无需手动生成 Prisma Client

## Next.js 16 关键约定

- **`params` / `searchParams` 是 async**：所有 page.tsx 里必须 `await params` / `await searchParams`
- **缓存默认关闭**：不存在 v14 那种自动缓存，需显式 `"use cache"` 才缓存
- **middleware.ts 已改名 proxy.ts**：本项目不用 middleware，鉴权在 `admin/layout.tsx` 做服务端校验
- **`next dev` / `next build` 加 `--webpack`** 避免 Turbopack + TW4 兼容问题

## 项目结构

```text
src/
├── app/
│   ├── layout.tsx              # 根布局
│   ├── page.tsx                # 首页：商品列表 + 搜索 + 分类筛选
│   ├── globals.css             # TW4 入口 (@import "tailwindcss" + @theme)
│   ├── products/[id]/page.tsx  # 商品详情
│   ├── cart/page.tsx           # 购物车
│   ├── orders/                 # 订单列表 + 详情
│   ├── auth/                   # 登录 + 注册
│   └── admin/                  # 后台 (layout.tsx 鉴权)
├── components/
│   ├── ui/                     # 通用 UI 组件 (button, input, card, badge, table, pagination)
│   ├── shop/                   # 前台业务组件 (header, product-list, search-bar, cart-item...)
│   └── admin/                  # 后台组件 (sidebar, product-form, category-form, order-status...)
└── lib/
    ├── prisma.ts               # Prisma Client 单例 (globalThis 避免 HMR 重复创建)
    ├── auth.ts                 # Better Auth 服务端配置
    ├── auth-client.ts          # Better Auth 客户端 hooks
    ├── validations.ts          # Zod schemas
    ├── utils.ts                # 工具函数 (orderNo 生成, 金额格式化)
    └── actions/                # Server Actions
        ├── auth.ts             # register
        ├── cart.ts             # addToCart, updateQuantity, removeItem
        ├── order.ts            # createOrder, payOrder, shipOrder, cancelOrder
        ├── product.ts          # CRUD (admin only)
        └── category.ts         # CRUD (admin only)
```

## 数据库 (Prisma + SQLite)

- 文件路径：`prisma/dev.db`（已 gitignore）
- 不提交 `dev.db`，通过 `pnpm db:seed` 重建

### 核心 Model

| Model | 关键字段 |
|---|---|
| User | id(CUID), name, email(unique), username(unique), displayUsername, password(可空), role(USER\|ADMIN) |
| Category | id, name(unique), slug(unique), sort |
| Product | id, name, priceInCents(Int), stock, imageUrl, categoryId(FK), isOnSale |
| CartItem | id, userId(FK), productId(FK), quantity, @@unique([userId, productId]) |
| Order | id, orderNo(unique), userId(FK), status(PENDING\|PAID\|SHIPPED\|CANCELLED), totalAmountInCents(Int) |
| OrderItem | id, orderId(FK), productId(FK), productName(snapshot), priceInCents(Int)(snapshot), quantity |

### 设计要点

- **金额统一用 Int 存储分为单位**，避免浮点精度问题；显示时 `/100` 格式化为元
- **OrderItem 存快照**——productName/price 下单时固化，商品后续改价不影历史订单
- **CartItem @@unique([userId, productId])**——同一用户对同一商品只有一条记录，重复加购只更新 quantity

## 常用命令

```bash
pnpm dev           # 开发服务器 (http://localhost:3000)
pnpm build         # 生产构建
pnpm db:push       # Schema → DB 同步
pnpm db:seed       # 运行 seed 脚本（tsx prisma/seed.ts）
pnpm db:studio     # Prisma Studio 数据库浏览器
pnpm db:reset      # 重置数据库（删 dev.db → push → seed）
```

## Server Actions 约定

所有 Action 返回统一类型：

```ts
type ActionResult<T = void> =
  | { success: true; data?: T }
  | { success: false; error: string }
```

- 入参用 Zod 校验，失败直接 return `{ success: false, error }`
- admin 专用 Action 内部校验 session.role
- Client Component 通过 `useActionState` / `startTransition` 调用
- **业务逻辑放 `src/lib/services/`**，Action 只留 `requireUser` + 调 service + `revalidatePath` + 错误包装。服务层不 import `next/headers` / `next/cache`，因此能被 `pnpm test` 直接用临时库调用

## 验证 Server Action（绕过 UI 直调）

浏览器自动化点不动某些按钮时（例如 `order-actions.tsx` 里的 `window.confirm`，**原生对话框会阻塞渲染器**，导致点击/截图全部超时），可用 curl 直调 Action 端点，等价于浏览器发出的那次请求：

```bash
# 1. 取 action id ↔ 导出名映射（需先 pnpm dev 且访问过目标页面）
node scripts/list-actions.mjs

# 2. 登录存 cookie（Better Auth username 插件）
curl -s -c jar.txt -X POST localhost:3000/api/auth/sign-in/username \
  -H "Content-Type: application/json" -d '{"username":"test@minimall.com","password":"12345678"}'

# 3. 调用：POST 到该 action 所属页面路径，body 是 JSON 数组形式的参数
curl -s -b jar.txt -X POST localhost:3000/orders/31 \
  -H "Next-Action: <action-id>" -H "Content-Type: text/plain;charset=UTF-8" -d "[31]"
```

- 成功与否看两处：dev server 日志出现 `└─ ƒ cancelOrder(31) in 22ms`，响应体是 RSC flight，可 grep 出 `{"success":false,"error":"..."}`
- manifest 只包含**已编译路由**的 action，冷启动后先访问一下对应页面再取
- 这是 dev 环境排查手段，不要写进生产代码或测试用例

## 鉴权

- Better Auth 的 `auth()` 在服务端获取 session
- Client Component 用 `useSession()` hook
- `/admin/*` 由 `admin/layout.tsx` 校验 role === "ADMIN"，非管理员 redirect 到登录页
- **关键坑**：Better Auth session.user 只包含标准字段（name/email/id 等），不包含自定义字段（如 role）。鉴权需要 role 时必须从数据库单独查 `prisma.user.findUnique({ select: { role: true } })`

<!-- superpowers-zh:begin (do not edit between these markers) -->
# Superpowers-ZH 中文增强版

本项目已安装 superpowers-zh 技能框架（20 个 skills），仅限本地使用，未入库。其他开发者 clone 后需单独安装。

## 核心规则

1. **收到任务时，先检查是否有匹配的 skill** — 哪怕只有 1% 的可能性也要检查
2. **设计先于编码** — 收到功能需求时，先用 brainstorming skill 做需求分析
3. **测试先于实现** — 写代码前先写测试（TDD）
4. **验证先于完成** — 声称完成前必须运行验证命令

## 可用 Skills

Skills 位于 `.claude/skills/` 目录（不入git），每个 skill 有独立的 `SKILL.md` 文件。

- **brainstorming**: 在任何创造性工作之前必须使用此技能——创建功能、构建组件、添加功能或修改行为。在实现之前先探索用户意图、需求和设计。
- **chinese-code-review**: 中文 review 沟通参考——话术模板、分级标注（必须修复/建议修改/仅供参考）、国内团队常见反模式应对。仅在用户显式 /chinese-code-review 时调用，不要根据上下文自动触发。
- **chinese-commit-conventions**: 中文 commit 与 changelog 配置参考——Conventional Commits 中文适配、commitlint/husky/commitizen 中文模板、conventional-changelog 中文配置。仅在用户显式 /chinese-commit-conventions 时调用，不要根据上下文自动触发。
- **chinese-documentation**: 中文文档排版参考——中英文空格、全半角标点、术语保留、链接格式、中文文案排版指北约定。仅在用户显式 /chinese-documentation 时调用，不要根据上下文自动触发。
- **chinese-git-workflow**: 国内 Git 平台配置参考——Gitee、Coding.net、极狐 GitLab、CNB 的 SSH/HTTPS/凭据/CI 接入差异与镜像同步配置。仅在用户显式 /chinese-git-workflow 时调用，不要根据上下文自动触发。
- **dispatching-parallel-agents**: 当面对 2 个以上可以独立进行、无共享状态或顺序依赖的任务时使用
- **executing-plans**: 当你有一份书面实现计划需要在单独的会话中执行，并设有审查检查点时使用
- **finishing-a-development-branch**: 当实现完成、所有测试通过、需要决定如何集成工作时使用——通过提供合并、PR 或清理等结构化选项来引导开发工作的收尾
- **mcp-builder**: MCP 服务器构建方法论 — 系统化构建生产级 MCP 工具，让 AI 助手连接外部能力
- **receiving-code-review**: 收到代码审查反馈后、实施建议之前使用，尤其当反馈不明确或技术上有疑问时——需要技术严谨性和验证，而非敷衍附和或盲目执行
- **requesting-code-review**: 完成任务、实现重要功能或合并前使用，用于验证工作成果是否符合要求
- **subagent-driven-development**: 当在当前会话中执行包含独立任务的实现计划时使用
- **systematic-debugging**: 遇到任何 bug、测试失败或异常行为时使用，在提出修复方案之前执行
- **test-driven-development**: 在实现任何功能或修复 bug 时使用，在编写实现代码之前
- **using-git-worktrees**: 当需要开始与当前工作区隔离的功能开发，或在执行实现计划之前使用——通过原生工具或 git worktree 回退机制确保隔离工作区存在
- **using-superpowers**: 在开始任何对话时使用——确立如何查找和使用技能，要求在任何响应（包括澄清性问题）之前调用 Skill 工具
- **verification-before-completion**: 在宣称工作完成、已修复或测试通过之前使用，在提交或创建 PR 之前——必须运行验证命令并确认输出后才能声称成功；始终用证据支撑断言
- **workflow-runner**: 在 Claude Code / OpenClaw / Cursor 中直接运行 agency-orchestrator YAML 工作流——无需 API key，使用当前会话的 LLM 作为执行引擎。当用户提供 .yaml 工作流文件或要求多角色协作完成任务时触发。
- **writing-plans**: 当你有规格说明或需求用于多步骤任务时使用，在动手写代码之前
- **writing-skills**: 当创建新技能、编辑现有技能或在部署前验证技能是否有效时使用

## 如何使用

当任务匹配某个 skill 时，使用 `Skill` 工具加载对应 skill 并严格遵循其流程。绝不要用 Read 工具读取 SKILL.md 文件。

如果你认为哪怕只有 1% 的可能性某个 skill 适用于你正在做的事情，你必须调用该 skill 检查。
<!-- superpowers-zh:end -->
