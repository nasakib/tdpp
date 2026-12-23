import type { NextConfig } from 'next';

const isGithubPages = process.env.GITHUB_ACTIONS === 'true';

const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  basePath: isGithubPages ? '/tdpp' : '',
  assetPrefix: isGithubPages ? '/tdpp/' : '',
};

export default nextConfig;
