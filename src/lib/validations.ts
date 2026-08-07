import { z } from "zod";

// 注册表单校验
export const registerSchema = z
  .object({
    name: z
      .string()
      .min(1, "请输入姓名")
      .max(50, "姓名不能超过50个字符"),
    email: z
      .string()
      .min(1, "请输入邮箱")
      .email("邮箱格式不正确"),
    password: z
      .string()
      .min(8, "密码至少8个字符")
      .max(100, "密码不能超过100个字符"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "两次密码不一致",
    path: ["confirmPassword"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;

// 统一的 Server Action 返回类型
export type ActionResult<T = void> =
  | { success: true; data?: T }
  | { success: false; error: string };
