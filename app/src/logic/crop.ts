// Maps the on-screen crop frame to pixel coordinates in the photo, for expo-image-manipulator.
export type Rect = { x: number; y: number; width: number; height: number };

/** Where an image of size (iw, ih) is drawn inside a box with resizeMode "contain". */
export function containRect(box: Rect, iw: number, ih: number): Rect {
  const scale = Math.min(box.width / iw, box.height / ih);
  const width = iw * scale, height = ih * scale;
  return { x: box.x + (box.width - width) / 2, y: box.y + (box.height - height) / 2, width, height };
}
/** Pixel crop rectangle in the original image for a frame drawn on screen. Null if the frame misses the image. */
export function frameToCrop(frame: Rect, box: Rect, iw: number, ih: number) {
  const shown = containRect(box, iw, ih);
  const x1 = Math.max(frame.x, shown.x), y1 = Math.max(frame.y, shown.y);
  const x2 = Math.min(frame.x + frame.width, shown.x + shown.width), y2 = Math.min(frame.y + frame.height, shown.y + shown.height);
  if (x2 - x1 < 4 || y2 - y1 < 4) return null;
  const k = iw / shown.width;
  const originX = Math.max(0, Math.floor((x1 - shown.x) * k));
  const originY = Math.max(0, Math.floor((y1 - shown.y) * k));
  const width = Math.min(iw - originX, Math.round((x2 - x1) * k));
  const height = Math.min(ih - originY, Math.round((y2 - y1) * k));
  return { originX, originY, width, height };
}
