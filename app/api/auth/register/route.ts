import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

const PasswordSchema = z
  .string()
  .min(1)
  .refine((v) => /[A-Z]/.test(v), 'Must contain an uppercase letter')
  .refine((v) => /[a-z]/.test(v), 'Must contain a lowercase letter')
  .refine((v) => /[^A-Za-z0-9]/.test(v), 'Must contain a special character')
  .refine((v) => v.length >= 8, 'Must be at least 8 characters');

const RegisterSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  password: PasswordSchema,
  organisation: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Invalid input' }, { status: 400 });
    }

    const { fullName, email, password, organisation } = parsed.data;

    const [existing] = await db.select().from(users).where(eq(users.email, email));

    if (existing) {
      return NextResponse.json({ success: false, error: 'An account with this email already exists' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const [newUser] = await db.insert(users).values({
      fullName,
      email,
      passwordHash,
      organisation,
    }).returning();

    return NextResponse.json({ success: true, data: { userId: newUser.userId } }, { status: 201 });
  } catch (error) {
    console.error('[POST /api/auth/register]', error);
    return NextResponse.json({ success: false, error: 'Failed to register' }, { status: 500 });
  }
}
