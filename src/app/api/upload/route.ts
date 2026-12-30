import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { put } from "@vercel/blob";
import { requireAdmin } from "@/lib/adminAuth";
import { isReadOnlyRuntime } from "@/lib/store";

export const runtime = "nodejs";

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB serverless body limit

const ALLOWED_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "audio/mpeg",
  "audio/mp4",
  "audio/x-m4a",
  "audio/wav",
  "audio/ogg",
  "video/mp4",
  "video/webm",
]);

const ALLOWED_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".mp3",
  ".m4a",
  ".wav",
  ".ogg",
  ".mp4",
  ".webm",
]);

function sanitizeFilename(original: string): { safeName: string; ext: string } {
  const base = path.basename(original || "upload").toLowerCase();
  const ext = path.extname(base).toLowerCase();
  const stem =
    base
      .slice(0, base.length - ext.length)
      .replace(/[^a-z0-9_-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 64) || "file";
  return { safeName: `${stem}${ext}`, ext };
}

/**
 * Admin-protected media upload handler.
 * - If BLOB_READ_WRITE_TOKEN is set:
 *   1) Uploads to Vercel Blob with `access: "public"` for Public stores.
 *   2) If the store is configured as Private, automatically uploads with
 *      `access: "private"` and returns `/api/blob/<pathname>` proxy URL.
 * - Else if local dev (!isReadOnlyRuntime()): writes to public/uploads/.
 * - Else: returns 503.
 */
export async function POST(req: NextRequest) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;

  const hasBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  if (!hasBlob && isReadOnlyRuntime()) {
    return NextResponse.json(
      {
        error:
          "Read-only serverless runtime: set BLOB_READ_WRITE_TOKEN (Vercel Blob) to enable /admin uploads in production.",
      },
      { status: 503 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    if (file.size <= 0) {
      return NextResponse.json({ error: "Uploaded file is empty." }, { status: 400 });
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        {
          error: `File exceeds the 4 MB serverless upload limit (${(
            file.size /
            (1024 * 1024)
          ).toFixed(1)} MB). Compress it or host larger videos externally.`,
        },
        { status: 413 }
      );
    }

    const { safeName, ext } = sanitizeFilename(file.name);
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        {
          error: `Unsupported file extension "${ext || "(none)"}". Allowed: png, jpg, jpeg, webp, gif, mp3, m4a, wav, ogg, mp4, webm.`,
        },
        { status: 400 }
      );
    }

    if (file.type && !ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
      return NextResponse.json(
        {
          error: `Unsupported MIME type "${file.type}". Allowed: images, audio (mp3/m4a/wav/ogg), and video (mp4/webm).`,
        },
        { status: 400 }
      );
    }

    const filename = `${Date.now()}-${safeName}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    if (hasBlob) {
      const blobPath = `kavi-uploads/${filename}`;
      try {
        const blob = await put(blobPath, buffer, {
          access: "public",
          addRandomSuffix: true,
          contentType: file.type || undefined,
        });
        return NextResponse.json({
          ok: true,
          url: blob.url,
          name: file.name,
          size: file.size,
          type: file.type,
          storage: "vercel-blob-public",
        });
      } catch (pubErr) {
        const msg = pubErr instanceof Error ? pubErr.message : String(pubErr);
        if (/private/i.test(msg)) {
          const blob = await put(blobPath, buffer, {
            access: "private",
            addRandomSuffix: true,
            contentType: file.type || undefined,
          });
          return NextResponse.json({
            ok: true,
            url: `/api/blob/${blob.pathname}`,
            name: file.name,
            size: file.size,
            type: file.type,
            storage: "vercel-blob-private",
          });
        }
        throw pubErr;
      }
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    fs.writeFileSync(path.join(uploadsDir, filename), buffer);

    return NextResponse.json({
      ok: true,
      url: `/uploads/${filename}`,
      name: file.name,
      size: file.size,
      type: file.type,
      storage: "local",
    });
  } catch (err) {
    const safeMsg = err instanceof Error ? err.message : "Failed to upload file.";
    return NextResponse.json({ error: safeMsg.slice(0, 220) }, { status: 500 });
  }
}
