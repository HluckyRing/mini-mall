import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "**.unsplash.com" },
      { protocol: "https", hostname: "**.githubusercontent.com" },
      // 所有 HTTPS 域名兜底，管理员输入的任何合法图片 URL 都能渲染
      { protocol: "https", hostname: "**" },
    ],
  },
};

export default nextConfig;
