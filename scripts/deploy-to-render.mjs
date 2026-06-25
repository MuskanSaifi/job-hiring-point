#!/usr/bin/env node
/**
 * Deploy JobHiringPoint to Render via API.
 * Usage: RENDER_API_KEY=rnd_xxx node scripts/deploy-to-render.mjs
 */
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const apiKey = process.env.RENDER_API_KEY;

if (!apiKey) {
  console.error("Missing RENDER_API_KEY. Get one from https://dashboard.render.com/u/settings#api-keys");
  process.exit(1);
}

function loadEnv() {
  const envPath = resolve(__dirname, "../.env");
  const raw = readFileSync(envPath, "utf8");
  const vars = {};
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    vars[trimmed.slice(0, idx)] = trimmed.slice(idx + 1);
  }
  return vars;
}

const env = loadEnv();
const secretKeys = [
  "MONGODB_URI",
  "JWT_SECRET",
  "RAZORPAY_KEY_ID",
  "RAZORPAY_KEY_SECRET",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
  "ADMIN_SETUP_SECRET",
];

const body = {
  type: "web_service",
  name: "jobhiringpoint",
  repo: "https://github.com/mayankinnodem/jobhiringpoint",
  branch: "main",
  runtime: "node",
  plan: "free",
  region: "singapore",
  buildCommand: "npm install && npm run build",
  startCommand: "npm run start",
  healthCheckPath: "/login",
  envVars: [
    { key: "NODE_ENV", value: "production" },
    { key: "NODE_VERSION", value: "20.18.0" },
    ...secretKeys.map((key) => ({
      key,
      value: env[key] || env[key.replace("NEXT_PUBLIC_", "")] || "",
    })),
    {
      key: "NEXT_PUBLIC_RAZORPAY_KEY_ID",
      value: env.NEXT_PUBLIC_RAZORPAY_KEY_ID || env.RAZORPAY_KEY_ID || "",
    },
  ].filter((item) => item.value),
};

const res = await fetch("https://api.render.com/v1/services", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify(body),
});

const text = await res.text();
if (!res.ok) {
  console.error(`Render API error (${res.status}):`, text);
  process.exit(1);
}

const data = JSON.parse(text);
const service = data.service ?? data;
const url = service.serviceDetails?.url || `https://${service.slug || service.name}.onrender.com`;
console.log("Deployed:", url);
