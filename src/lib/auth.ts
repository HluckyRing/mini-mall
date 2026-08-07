import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { username } from "better-auth/plugins";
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
