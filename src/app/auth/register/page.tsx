"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { register } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(register, null);

  // 注册成功后跳转首页
  useEffect(() => {
    if (state?.success) {
      router.push("/");
    }
  }, [state, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center text-zinc-900 dark:text-zinc-50">
          注册
        </h1>
        <p className="mt-2 text-center text-sm text-zinc-500 dark:text-zinc-400">
          已有账号？
          <Link href="/auth/login" className="text-zinc-900 underline dark:text-zinc-50">
            立即登录
          </Link>
        </p>

        <form action={formAction} className="mt-8 flex flex-col gap-4">
          <Input
            id="name"
            name="name"
            type="text"
            label="姓名"
            placeholder="请输入姓名"
            required
          />
          <Input
            id="email"
            name="email"
            type="email"
            label="邮箱"
            placeholder="请输入邮箱"
            required
          />
          <Input
            id="password"
            name="password"
            type="password"
            label="密码"
            placeholder="至少8个字符"
            required
          />
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            label="确认密码"
            placeholder="请再次输入密码"
            required
          />

          {state && !state.success && (
            <p className="text-sm text-red-500 text-center">{state.error}</p>
          )}

          <Button type="submit" disabled={isPending} className="mt-2">
            {isPending ? "注册中..." : "注册"}
          </Button>
        </form>
      </div>
    </div>
  );
}
