/** @type {import('next').NextConfig} */
const nextConfig = {
  // Cloudflare Workers have no Next.js image optimizer; the only <Image> is
  // the local logo, so serve originals.
  images: { unoptimized: true },
  // Security headers, moved here from vercel.json so every host serves them.
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ]
  },
  // The apex is canonical: metadataBase, sitemap, robots and the JSON-LD
  // SITE_URL all point at https://healthyinsight.eu. This keeps the two hosts from ever
  // serving the same page under different URLs if that setting is lost.
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.healthyinsight.eu' }],
        destination: 'https://healthyinsight.eu/:path*',
        permanent: true,
      },
    ]
  },
}

module.exports = nextConfig

// Lets `next dev` use Cloudflare bindings locally. No effect on builds.
if (process.env.NODE_ENV === 'development') {
  require('@opennextjs/cloudflare').initOpenNextCloudflareForDev()
}
