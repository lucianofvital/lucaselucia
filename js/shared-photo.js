export function placePhoto(container, image, rect) {
  const surface = new Image();
  surface.src = image.currentSrc || image.src;
  surface.alt = '';
  surface.setAttribute('aria-hidden', 'true');
  surface.className = 'shared-photo';
  for (const key of ['left', 'top', 'width', 'height']) surface.style[key] = rect[key] + 'px';
  container.append(surface);
  return surface;
}

export function photoBounds(image, fit, clippingParent) {
  const rect = image.getBoundingClientRect();
  if (fit === 'cover') {
    const clip = clippingParent.getBoundingClientRect();
    return {
      left: rect.left, top: rect.top, width: rect.width, height: rect.height,
      clipPath: `inset(${Math.max(0, clip.top - rect.top)}px ${Math.max(0, rect.right - clip.right)}px ${Math.max(0, rect.bottom - clip.bottom)}px ${Math.max(0, clip.left - rect.left)}px)`
    };
  }
  const ratio = Math.min(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
  const width = image.naturalWidth * ratio;
  const height = image.naturalHeight * ratio;
  return { left: rect.left + (rect.width - width) / 2, top: rect.top + (rect.height - height) / 2, width, height };
}
