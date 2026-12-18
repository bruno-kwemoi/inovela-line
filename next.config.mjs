/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [{ source: "/orders", destination: "/order", permanent: false }];
  },
};
export default nextConfig;
