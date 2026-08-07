import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

// Better Auth API 路由处理器
export const { GET, POST } = toNextJsHandler(auth);
