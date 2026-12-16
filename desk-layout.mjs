// Geometry from the phone review. Ignore rows clipped above or below the viewport.
export function checkPhone({ width, height, content, rows }) {
  const visible = rows.filter(
    (r) => r.top >= 0 && r.bottom <= height && r.bottom > r.top && r.left >= 0 && r.right <= width,
  );
  if (content > width || visible.length < 7)
    throw Error('Visible blocks ' + visible.length + ' / 7, content ' + content + ' / ' + width + ' px');
  return visible.length;
}
