import 'dotenv/config';
import postgres from 'postgres';
import fs from 'fs';
import path from 'path';

const sql = postgres(process.env.DATABASE_URL!);

async function runMigrations() {
  console.log('Running migrations...');
  const migrationsDir = path.join(process.cwd(), 'lib/db/migrations');
  const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();

  for (const file of files) {
    console.log(`Executing ${file}...`);
    const sqlContent = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    try {
      await sql.unsafe(sqlContent);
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
