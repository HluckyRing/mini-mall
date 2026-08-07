/**
 * 金额格式化：以分为单位的整数 → 元（保留两位小数）
 * 示例: 7990 → "¥79.90"
 */
export function formatPrice(cents: number): string {
  return `¥${(cents / 100).toFixed(2)}`;
}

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
