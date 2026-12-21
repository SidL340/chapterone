import { execSync } from "node:child_process";

const dbUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL ||
  process.env.MYSQL_URL ||
  "";

const directDbUrl =
  process.env.DIRECT_URL ||
  process.env.POSTGRES_URL_NON_POOLING ||
  dbUrl;

let schemaPath = "prisma/schema.prisma";
if (dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://")) {
  schemaPath = "prisma/schema.postgres.prisma";
} else if (dbUrl.startsWith("mysql://")) {
  schemaPath = "prisma/schema.mysql.prisma";
} else if (process.env.VERCEL === "1") {
  schemaPath = "prisma/schema.postgres.prisma";
}

const runtimeEnv = {
  ...process.env,
  ...(dbUrl && !process.env.DATABASE_URL ? { DATABASE_URL: dbUrl } : {}),
};

console.log(`[vercel-build] Selected Prisma schema: ${schemaPath}`);
execSync(`npx prisma generate --schema=${schemaPath}`, {
  stdio: "inherit",
  env: runtimeEnv,
});

const hasCloudDb =
  dbUrl.startsWith("postgres://") ||
  dbUrl.startsWith("postgresql://") ||
  dbUrl.startsWith("mysql://");

if (process.env.VERCEL === "1" && hasCloudDb) {
  const pushEnv = {
    ...runtimeEnv,
    ...(directDbUrl ? { DATABASE_URL: directDbUrl } : {}),
  };

  console.log("[vercel-build] Syncing database schema (prisma db push)...");
  execSync(`npx prisma db push --schema=${schemaPath}`, {
    stdio: "inherit",
    env: pushEnv,
  });

  console.log("[vercel-build] Ensuring initial Nepal seed data...");
  execSync("npx tsx prisma/seed.ts", {
    stdio: "inherit",
    env: runtimeEnv,
  });
} else if (process.env.VERCEL === "1") {
  console.warn(
    "[vercel-build] No PostgreSQL/MySQL DATABASE_URL set yet — building Next.js app with Postgres client."
  );
}

execSync("npx next build", {
  stdio: "inherit",
  env: runtimeEnv,
});
