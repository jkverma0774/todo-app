import "server-only";

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "./schema";

function getDatabaseUrl() {
  const url = process.env.DATABASE_URL;

  if (!url) {
    throw new Error(
      "DATABASE_URL is missing. Add it to .env.local for local development and to Vercel for deployment."
    );
  }

  return url;
}

export function getDb() {
  const client = neon(getDatabaseUrl());
  return drizzle({ client, schema });
}
