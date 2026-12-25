export const MAX_STATUE_PHOTOS = 4;

export function isStatuePhotoId(id: string): boolean {
  return /^[A-Za-z0-9_-]{22}$/.test(id);
}

/** Where a photo is kept in the private Vercel Blob store. */
export function statuePhotoPathname(id: string): string {
  return `statue-photos/${id}.jpg`;
}
