/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'http', hostname: '127.0.0.1' },
      { protocol: 'https', hostname: 'daffaislamy.biz.id' },
      { protocol: 'https', hostname: 'www.cutad.web.id' },
      { protocol: 'https', hostname: 'v-img.crazymaplestudios.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' }
    ]
  }
};

export default nextConfig;
