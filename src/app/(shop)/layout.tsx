import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/shop/header";

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 服务端获取 session 用于 SSR，客户端 useSession 在 hydration 后接管
  let serverUser: { name: string; email: string; isAdmin: boolean } | null =
    null;
  const session = await getServerSession();
  if (session?.user?.id) {
    const dbUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });
    serverUser = {
      name: session.user.name,
      email: session.user.email,
      isAdmin: dbUser?.role === "ADMIN",
    };

    // 管理员自动跳转后台，不展示前台商城
    if (dbUser?.role === "ADMIN") redirect("/admin");
  }

  return (
    <>
      <Header serverUser={serverUser} />
      <main className="flex-1">{children}</main>
    </>
  );
}
