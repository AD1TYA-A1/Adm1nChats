// app/api/getCurrentUser/route.js
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value; // match your actual cookie name

  if (!token) return Response.json({ user: null }, { status: 401 });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return Response.json({ user: decoded });
  } catch (e) {
    console.log(e)
    return Response.json({ user: null }, { status: 401 });
  }
}