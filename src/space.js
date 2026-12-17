// Scene geometry lives in projected art pixels. A resize only changes this window.
export function frameView(canvas, centerX, centerY, designWidth, designHeight) {
  const width = canvas.clientWidth || 1,
    height = canvas.clientHeight || 1;
  const scale = Math.min(width / designWidth, height / designHeight);
  const w = Math.round(width / scale),
    h = Math.round(height / scale);
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  canvas.getContext("2d").imageSmoothingEnabled = false;
  return {
    w,
    h,
    scale,
    ox: Math.round(centerX - w / 2),
    oy: Math.round(centerY - h / 2),
  };
}

// The Storybook Shop is the yardstick. Movement changes only the origin.
export function roomScale(w, h) {
  return Math.max(w / 1180, h / 690, Math.min(w / 370, h / 490));
}
