"use server";

import { APIError } from "better-auth";
import { registerSchema, type ActionResult } from "@/lib/validations";
import { auth } from "@/lib/auth";

// 将 Better Auth 结构化错误码映射为中文
function translateAuthError(error: unknown): string {
  if (error instanceof APIError) {
    switch (error.body?.code) {
      case "USER_ALREADY_EXISTS":
        return "该邮箱已被注册";
      case "INVALID_USERNAME":
        return "用户名格式不正确";
      case "PASSWORD_TOO_SHORT":
        return "密码过短，至少需要8个字符";
      default:
        return error.body?.message || "注册失败，请稍后重试";
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "注册失败，请稍后重试";
}

// 用户注册 Server Action
export async function register(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  // Zod 校验输入
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0].message };
  }

  const { name, email, password } = parsed.data;

  try {
    // 调用 Better Auth 注册 API
    // username 设置为 email，登录时使用邮箱作为用户名
    await auth.api.signUpEmail({
      body: { name, email, username: email, password },
      asResponse: false,
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: translateAuthError(error) };
  }
}
