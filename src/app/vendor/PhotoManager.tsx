"use client";

import { useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { ImagePlus, Loader2, Star, Trash2, Link2 } from "lucide-react";
import { MAX_PHOTO_BYTES, MAX_PHOTOS, PHOTO_CONTENT_TYPES, isPhotoUrl } from "@/lib/photos";

type Props = {
  vendorId: string;
  photos: string[];
  onChange: (photos: string[]) => void;
};

const inputCls =
  "flex-1 bg-[var(--dark)] border border-[var(--dark-border)] rounded-xl px-4 py-2.5 text-white placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--gold)] transition-colors text-sm";

/** Безпечне ім'я файлу: латиниця, цифри, дефіс; кирилиця й пробіли — геть. */
function safeName(file: File): string {
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const base = file.name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `${base || "photo"}.${ext}`;
}

export default function PhotoManager({ vendorId, photos, onChange }: Props) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [link, setLink] = useState("");

  const free = MAX_PHOTOS - photos.length;

  async function handleFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    setError(null);

    const files = Array.from(list);
    const problems: string[] = [];
    const accepted = files.filter((f) => {
      if (!PHOTO_CONTENT_TYPES.includes(f.type)) {
        problems.push(`«${f.name}» — не JPG, PNG чи WebP`);
        return false;
      }
      if (f.size > MAX_PHOTO_BYTES) {
        problems.push(`«${f.name}» — більше 8 МБ`);
        return false;
      }
      return true;
    });
    if (accepted.length > free) {
      problems.push(`Можна додати ще ${free} фото, решту пропущено`);
    }
    const batch = accepted.slice(0, Math.max(free, 0));

    let current = photos;
    setUploading({ done: 0, total: batch.length });
    for (const file of batch) {
      try {
        const blob = await upload(`vendors/${vendorId}/${safeName(file)}`, file, {
          access: "public",
          handleUploadUrl: "/api/vendors/me/photos",
          contentType: file.type,
        });
        current = [...current, blob.url];
        onChange(current);
      } catch (e) {
        problems.push(`«${file.name}» не завантажилося${e instanceof Error ? `: ${e.message}` : ""}`);
      }
      setUploading((u) => (u ? { ...u, done: u.done + 1 } : u));
    }
    setUploading(null);
    if (problems.length) setError(problems.join(". "));
    if (fileInput.current) fileInput.current.value = "";
  }

  function addLink() {
    const url = link.trim();
    if (!isPhotoUrl(url)) {
      setError("Посилання має починатися з https://");
      return;
    }
    if (free <= 0) {
      setError(`Не більше ${MAX_PHOTOS} фото`);
      return;
    }
    setError(null);
    onChange([...photos, url]);
    setLink("");
  }

  function remove(i: number) {
    onChange(photos.filter((_, idx) => idx !== i));
  }

  function makeCover(i: number) {
    if (i === 0) return;
    const next = [...photos];
    const [picked] = next.splice(i, 1);
    onChange([picked, ...next]);
  }

  return (
    <div>
      <label className="block text-sm text-[var(--text-muted)] mb-2">
        Фото ({photos.length} з {MAX_PHOTOS})
      </label>

      {photos.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-3">
          {photos.map((url, i) => (
            <div
              key={url + i}
              className={`relative aspect-square rounded-xl overflow-hidden border ${
                i === 0 ? "border-[var(--gold)]" : "border-[var(--dark-border)]"
              } bg-[var(--dark)] group`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="w-full h-full object-cover" />
              {i === 0 && (
                <span className="absolute top-1.5 left-1.5 text-[10px] font-semibold bg-[var(--gold)] text-black rounded-md px-1.5 py-0.5">
                  Обкладинка
                </span>
              )}
              <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 p-1.5 bg-gradient-to-t from-black/70 to-transparent">
                {i !== 0 && (
                  <button
                    type="button"
                    onClick={() => makeCover(i)}
                    title="Зробити обкладинкою"
                    className="p-1.5 rounded-lg bg-black/60 text-white hover:text-[var(--gold)]"
                  >
                    <Star className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => remove(i)}
                  title="Видалити фото"
                  className="p-1.5 rounded-lg bg-black/60 text-white hover:text-red-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <input
        ref={fileInput}
        type="file"
        accept={PHOTO_CONTENT_TYPES.join(",")}
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <button
        type="button"
        disabled={!!uploading || free <= 0}
        onClick={() => fileInput.current?.click()}
        className="w-full flex items-center justify-center gap-2 border border-dashed border-[var(--dark-border)] hover:border-[var(--gold)] rounded-xl py-4 text-sm text-white disabled:opacity-50 transition-colors"
      >
        {uploading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Завантажую {uploading.done + 1 > uploading.total ? uploading.total : uploading.done + 1} з{" "}
            {uploading.total}…
          </>
        ) : (
          <>
            <ImagePlus className="w-4 h-4" />
            {free > 0 ? "Додати фото з телефона чи комп'ютера" : "Досягнуто ліміту фото"}
          </>
        )}
      </button>

      <div className="flex gap-2 mt-3">
        <input
          className={inputCls}
          value={link}
          onChange={(e) => setLink(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addLink();
            }
          }}
          placeholder="або вставте посилання https://..."
        />
        <button
          type="button"
          onClick={addLink}
          disabled={!link.trim()}
          className="flex items-center gap-1.5 px-4 rounded-xl border border-[var(--dark-border)] text-sm text-white hover:border-[var(--gold)] disabled:opacity-50"
        >
          <Link2 className="w-4 h-4" />
          Додати
        </button>
      </div>

      {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
      <p className="text-[var(--text-muted)] text-xs mt-2">
        JPG, PNG або WebP до 8 МБ. Перше фото стає обкладинкою картки — зірочка робить
        обкладинкою інше. Після змін натисніть «Зберегти».
      </p>
    </div>
  );
}
