import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { email, password, name, action } = body;

  if (action === "register") {
    if (!name || !email || !password) {
      return NextResponse.json({ error: "Все поля обязательны" }, { status: 400 });
    }
    if (password.length < 4) {
      return NextResponse.json({ error: "Пароль минимум 4 символа" }, { status: 400 });
    }
    const existing = db.getUserByEmail(email);
    if (existing) {
      return NextResponse.json({ error: "Пользователь с таким email уже существует" }, { status: 409 });
    }
    const user = db.createUser({
      name, email, password, role: "buyer",
      avatar: `https://picsum.photos/seed/${Date.now().toString(36)}/200/200`,
    });
    const { password: _, ...safe } = user;
    return NextResponse.json(safe, { status: 201 });
  }

  // Login
  const user = db.getUserByEmail(email);
  if (!user || user.password !== password) {
    return NextResponse.json({ error: "Неверный email или пароль" }, { status: 401 });
  }
  const { password: _, ...safe } = user;
  return NextResponse.json(safe);
}
