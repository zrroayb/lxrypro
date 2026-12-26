/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  experimental: { globalNotFound: true }, // app/global-not-found.tsx -> out/404.html
  trailingSlash: true,
  images: { unoptimized: true },
};
export default nextConfig;
