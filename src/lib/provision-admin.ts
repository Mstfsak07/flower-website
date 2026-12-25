import "server-only";

import { timingSafeEqual } from "node:crypto";
import { authenticateAdminAccount, hashPassword } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";

const adminLogin = "muhammetdemirel@riva";

export async function provisionAdminAccount(email: string, password: string) {
  const initialPassword = process.env.RIVA_ADMIN_INITIAL_PASSWORD;
  if (email !== adminLogin || !initialPassword || !process.env.DATABASE_URL) return null;

  const passwordHash = hashPassword(password);
  const initialHash = hashPassword(initialPassword);
  if (!timingSafeEqual(Buffer.from(passwordHash, "hex"), Buffer.from(initialHash, "hex"))) return null;

  // An existing account keeps its role and password, including after a password change.
  await prisma.user.createMany({
    data: [{ email, name: "Muhammet Demirel", role: "ADMIN", passwordHash }],
    skipDuplicates: true,
  });

  return authenticateAdminAccount(email, password);
}
