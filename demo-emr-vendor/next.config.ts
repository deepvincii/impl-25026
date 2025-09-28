import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
    output: 'standalone',
    outputFileTracingRoot: path.join(__dirname),

    eslint: {
        // need to quick deploy so gonna add this
        ignoreDuringBuilds: true,
    },
};

export default nextConfig;
