import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { username } from "better-auth/plugins";
import { headers } from "next/headers";
import { prisma } from "./prisma";

// Better Auth 服务端配置
// emailAndPassword 启用邮箱注册/登录，username 插件添加用户名支持
export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "sqlite",
  }),
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  emailAndPassword: {
    enabled: true,
  },
  plugins: [
    username({
      // 用 email 作为登录标识，允许 @ 和 .
      usernameValidator: (username: string) =>
        /^[a-zA-Z0-9_.@+\-]+$/.test(username),
      minUsernameLength: 5,
      maxUsernameLength: 100,
    }),
  ],
});

// 共享的 session 获取函数，供 Server Component 和 Server Action 复用
export async function getServerSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session;
}

// 获取当前用户 ID，未登录抛错（供 Server Action 复用）
export async function requireUser(): Promise<string> {
  const session = await getServerSession();
  if (!session?.user?.id) throw new Error("请先登录");
  return session.user.id;
}

// 校验管理员权限，非管理员抛错（供 admin Server Action 复用）
export async function requireAdmin(): Promise<string> {
  const session = await getServerSession();
  if (!session?.user?.id) throw new Error("请先登录");
  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });
  if (dbUser?.role !== "ADMIN") throw new Error("仅管理员可操作");
  return session.user.id;
}
