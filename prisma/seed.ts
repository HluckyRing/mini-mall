import { PrismaClient } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 开始填充种子数据...\n");

  // ========== 清除旧数据（按依赖顺序从内到外） ==========
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  // ========== 用户 ==========
  // 使用 Better Auth 的 scrypt 哈希（匹配 password.verify 格式）
  const passwordHash = await hashPassword("12345678");

  const admin = await prisma.user.create({
    data: {
      name: "管理员",
      email: "admin@minimall.com",
      username: "admin@minimall.com",
      displayUsername: "管理员",
      role: "ADMIN",
      emailVerified: true,
    },
  });

  const testUser = await prisma.user.create({
    data: {
      name: "测试用户",
      email: "test@minimall.com",
      username: "test@minimall.com",
      displayUsername: "测试用户",
      role: "USER",
      emailVerified: true,
    },
  });

  // Better Auth 将密码哈希存在 Account 表（providerId = "credential"）
  await prisma.account.createMany({
    data: [
      {
        accountId: admin.id,
        providerId: "credential",
        userId: admin.id,
        password: passwordHash,
      },
      {
        accountId: testUser.id,
        providerId: "credential",
        userId: testUser.id,
        password: passwordHash,
      },
    ],
  });

  console.log(`✅ 用户: ${admin.email}(管理员), ${testUser.email}(普通用户)`);

  // ========== 分类 ==========
  const categories = await Promise.all([
    prisma.category.create({ data: { name: "时尚服饰", slug: "fashion", sort: 1 } }),
    prisma.category.create({ data: { name: "数码电子", slug: "electronics", sort: 2 } }),
    prisma.category.create({ data: { name: "家居生活", slug: "home", sort: 3 } }),
    prisma.category.create({ data: { name: "食品饮料", slug: "food", sort: 4 } }),
  ]);

  console.log(`✅ 分类: ${categories.map((c) => c.name).join(", ")}`);

  // ========== 商品 ==========
  const productData = [
    // 时尚服饰
    { name: "经典款白色T恤", description: "纯棉面料，舒适透气，百搭基础款", priceInCents: 7990, stock: 200, imageUrl: "https://picsum.photos/seed/p1/400/400", categoryId: categories[0].id },
    { name: "修身牛仔裤", description: "弹力丹宁面料，修身剪裁，四季可穿", priceInCents: 19900, stock: 150, imageUrl: "https://picsum.photos/seed/p2/400/400", categoryId: categories[0].id },
    { name: "轻薄羽绒服", description: "90%白鸭绒填充，轻便保暖，可收纳", priceInCents: 49900, stock: 80, imageUrl: "https://picsum.photos/seed/p3/400/400", categoryId: categories[0].id },
    // 数码电子
    { name: "无线蓝牙耳机", description: "主动降噪，30小时续航，IPX5防水", priceInCents: 29900, stock: 120, imageUrl: "https://picsum.photos/seed/p4/400/400", categoryId: categories[1].id },
    { name: "机械键盘 87键", description: "Cherry MX轴体，RGB背光，热插拔", priceInCents: 34900, stock: 60, imageUrl: "https://picsum.photos/seed/p5/400/400", categoryId: categories[1].id },
    { name: "便携式充电宝 20000mAh", description: "快充PD 65W，支持笔记本充电，LED电量显示", priceInCents: 15900, stock: 200, imageUrl: "https://picsum.photos/seed/p6/400/400", categoryId: categories[1].id },
    // 家居生活
    { name: "北欧风台灯", description: "三档色温无极调光，护眼柔光，简约设计", priceInCents: 12900, stock: 90, imageUrl: "https://picsum.photos/seed/p7/400/400", categoryId: categories[2].id },
    { name: "竹纤维毛巾三件套", description: "天然抗菌，柔软吸水，不掉毛絮", priceInCents: 4990, stock: 300, imageUrl: "https://picsum.photos/seed/p8/400/400", categoryId: categories[2].id },
    { name: "真空保温杯 500ml", description: "316不锈钢内胆，12小时保温，食品级材质", priceInCents: 8900, stock: 180, imageUrl: "https://picsum.photos/seed/p9/400/400", categoryId: categories[2].id },
    // 食品饮料
    { name: "精品挂耳咖啡 20袋装", description: "埃塞俄比亚耶加雪菲，中度烘焙，花果香明显", priceInCents: 6900, stock: 250, imageUrl: "https://picsum.photos/seed/p10/400/400", categoryId: categories[3].id },
    { name: "坚果混合装 500g", description: "腰果+巴旦木+核桃+夏威夷果，每日坚果", priceInCents: 7990, stock: 160, imageUrl: "https://picsum.photos/seed/p11/400/400", categoryId: categories[3].id },
    { name: "有机绿茶 250g", description: "明前采摘，手工炒制，清香回甘", priceInCents: 12800, stock: 100, imageUrl: "https://picsum.photos/seed/p12/400/400", categoryId: categories[3].id },
  ];

  await prisma.product.createMany({ data: productData });

  console.log(`✅ 商品: ${productData.length} 个商品已创建`);

  console.log(`\n🎉 种子数据填充完成！`);
  console.log(`   管理员: admin@minimall.com / 12345678`);
  console.log(`   测试用户: test@minimall.com / 12345678`);
}

main()
  .catch((e) => {
    console.error("❌ seed 失败:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
