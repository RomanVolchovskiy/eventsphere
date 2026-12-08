import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { authOptions } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { MAX_PHOTO_BYTES, PHOTO_CONTENT_TYPES } from "@/lib/photos";

export const dynamic = "force-dynamic";

/**
 * Видає браузеру одноразовий токен, щоб фото завантажувалося напряму у
 * Vercel Blob, оминаючи ліміт розміру запиту до функції (4.5 МБ).
 * Сам файл через сервер не йде; URL зберігається в профіль звичайним PUT
 * /api/vendors/me, коли виконавець натискає «Зберегти».
 *
 * Потрібна змінна середовища BLOB_READ_WRITE_TOKEN (Vercel → Storage → Blob).
 */
export async function POST(request: NextRequest) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      { error: "Завантаження фото ще не налаштоване на сервері" },
      { status: 503 },
    );
  }

  let body: HandleUploadBody;
  try {
    body = (await request.json()) as HandleUploadBody;
  } catch {
    return NextResponse.json({ error: "Некоректний запит" }, { status: 400 });
  }

  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const session = await getServerSession(authOptions);
        if (!session) throw new Error("Необхідна авторизація");

        const vendor = await getDb().vendor.findUnique({
          where: { userId: session.user.id },
          select: { id: true },
        });
        if (!vendor) throw new Error("Профіль виконавця не знайдено");

        // Кожен виконавець пише лише у свою «папку».
        if (!pathname.startsWith(`vendors/${vendor.id}/`) || pathname.includes("..")) {
          throw new Error("Некоректний шлях файлу");
        }

        return {
          allowedContentTypes: PHOTO_CONTENT_TYPES,
          maximumSizeInBytes: MAX_PHOTO_BYTES,
          addRandomSuffix: true,
        };
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Не вдалося завантажити фото";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
