export const MAX_STATUE_PHOTOS = 4;
export const STATUE_PHOTO_FOLDER = 'statue-photos/';
/** Photos older than this are deleted every day. The privacy policy and the upload form show this number. */
export const STATUE_PHOTO_RETENTION_DAYS = 90;

export function isStatuePhotoId(id: string): boolean {
  return /^[A-Za-z0-9_-]{22}$/.test(id);
}

/** Where a photo is kept in the private Vercel Blob store. */
export function statuePhotoPathname(id: string): string {
  return `${STATUE_PHOTO_FOLDER}${id}.jpg`;
}
