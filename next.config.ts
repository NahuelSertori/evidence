import type { NextConfig } from "next";
import { config } from "dotenv";
import { resolve } from "node:path";

// The repository keeps shared local secrets one level above the Next.js app.
config({ path: resolve(process.cwd(), "../.env"), override: false, quiet: true });

const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;
