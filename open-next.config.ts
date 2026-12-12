import { defineCloudflareConfig } from '@opennextjs/cloudflare'
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache'

// Pages are prerendered at build time and served from the Worker's static
// assets. Content changes ship with a deploy (merge to main), so there is no
// runtime revalidation: MDX is compiled with `new Function`, which Workers do
// not allow, so a page must never be re-rendered inside the Worker.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
})
