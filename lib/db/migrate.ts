import 'dotenv/config';
import { postgres } from 'postgres';
import { db } from './client';
import fs from 'fs';
import path from 'path';

async function runMigrations() {
  console.log('Running migrations...');
  const migrationsDir = path.join(process.cwd(), 'lib/db/migrations');
  const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();

  for (const file of files) {
    console.log(`Executing ${file}...`);
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    // Split by semicolons if they aren't inside quotes/comments (simple split for now)
    // Actually, postgres-js can take a full SQL string but it's better to execute parts if needed
    try {
      await db.execute(sql as any);
      console.log(`Successfully executed ${file}`);
    } catch (err) {
      console.error(`Error executing ${file}:`, err);
      process.exit(1);
    }
  }

  console.log('Migrations complete.');
  process.exit(0);
}

runMigrations();
