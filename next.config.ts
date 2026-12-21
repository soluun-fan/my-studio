import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The local development database loads its own WebAssembly files, which a bundle would lose.
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default nextConfig;
