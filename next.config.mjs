/** @type {import('next').NextConfig} */
const nextConfig = {
  // 移除standalone模式，使用默認輸出
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
