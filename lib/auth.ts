
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { connection } from "next/server";

const secret = new TextEncoder().encode(
  process.env.AUTH_SECRET
);

export async function createSession(user: {
  id: number;
  name: string;
  email: string;
  role: string;
}) {
  const token = await new SignJWT({
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1d")
    .sign(secret);

  const cookieStore = await cookies();

  cookieStore.set("florist_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
}

export async function getSession() {
  // Pastikan proses ini berjalan saat request, bukan prerendering
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get("florist_session")?.value;

  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch {
    return null;
  }
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete("florist_session");
}
