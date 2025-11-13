/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  
  // Configuración para servir archivos estáticos
  async rewrites() {
    return [
      {
        source: '/uploads/:path*',
        destination: '/uploads/:path*',
      },
    ];
  },
  
  // Configuración de imágenes
  images: {
    domains: ['localhost'],
    unoptimized: true,
  },
};

module.exports = nextConfig;