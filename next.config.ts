import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Database drivers load from node_modules at run time: PGlite ships its own WebAssembly Postgres, pg has optional native parts.
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
};

export default nextConfig;
