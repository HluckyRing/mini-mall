"use client";

import { createAuthClient } from "better-auth/react";
import { usernameClient } from "better-auth/client/plugins";

// Better Auth 客户端（React hooks）
// 注册 usernameClient 使 signIn.username 有完整类型
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:3000",
  plugins: [usernameClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;
