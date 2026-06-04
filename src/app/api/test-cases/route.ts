import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    const userId = user?.id || null;

    const { name, description, mode, content } = await request.json();
    
    if (!name || !mode || !content) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const testCase = await db.testCase.create({
      data: {
        name,
        description,
        mode,
        content,
        userId,
      },
    });

    return NextResponse.json(testCase, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { id, name, description, mode, content } = await request.json();
    
    if (!id || !name || !mode || !content) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const testCase = await db.testCase.update({
      where: { id },
      data: {
        name,
        description,
        mode,
        content,
      },
    });

    return NextResponse.json(testCase);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
