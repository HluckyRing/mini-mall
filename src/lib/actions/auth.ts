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
      case "USERNAME_IS_ALREADY_TAKEN":
        return "该用户名已被使用";
      case "INVALID_USERNAME":
        return "用户名格式不正确";
      case "INVALID_PASSWORD":
      case "PASSWORD_TOO_SHORT":
        return "密码过短，至少需要8个字符";
      case "PASSWORD_TOO_LONG":
        return "密码过长，请不要超过100个字符";
      case "INVALID_EMAIL":
        return "邮箱格式不正确";
      case "EMAIL_CANNOT_BE_USED":
        return "该邮箱不可使用";
      case "PASSWORD_COMPROMISED":
        return "该密码安全性不足，已被数据泄露收录，请更换密码";
      default:
        return "注册失败，请稍后重试";
    }
  }
  if (error instanceof Error) {
    // 避免暴漏 Better Auth 原始英文错误，比如 "Invalid username or password"
    return "注册失败，请稍后重试";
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
