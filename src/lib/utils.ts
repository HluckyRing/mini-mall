/**
 * 金额格式化：以分为单位的整数 → 元（保留两位小数）
 * 示例: 7990 → "¥79.90"
 */
export function formatPrice(cents: number): string {
  return `¥${(cents / 100).toFixed(2)}`;
}

// 订单状态 → 中文文案 + 颜色样式
export const orderStatusMap: Record<string, { label: string; className: string }> = {
  PENDING: { label: "待支付", className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" },
  PAID: { label: "已支付", className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  SHIPPED: { label: "已发货", className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  CANCELLED: { label: "已取消", className: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400" },
};

/**
 * 生成订单编号：时间戳 + 6位随机数
 */
export function generateOrderNo(): string {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, "");
  const time = now.toTimeString().slice(0, 8).replace(/:/g, "");
  const random = Math.floor(Math.random() * 1000000)
    .toString()
    .padStart(6, "0");
  return `${date}${time}${random}`;
}
