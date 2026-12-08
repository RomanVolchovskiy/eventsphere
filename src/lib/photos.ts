/** Спільні правила для фото виконавців — і для сервера, і для браузера. */

/** Формати, які браузер точно покаже в каталозі. */
export const PHOTO_CONTENT_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
export const MAX_PHOTOS = 10;

/** У профіль приймаємо лише https-посилання, щоб не тягнути в каталог щось інше. */
export function isPhotoUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}
