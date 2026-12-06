export function placePhoto(container, image, rect) {
  const surface = new Image();
  surface.src = image.currentSrc || image.src;
  surface.alt = '';
  surface.setAttribute('aria-hidden', 'true');
  surface.className = 'shared-photo';
  for (const key of ['left', 'top', 'width', 'height']) surface.style[key] = rect[key] + 'px';
  container.append(surface);
  surface.style.transformOrigin = '0 0';
  return surface;
}

export function photoTransform(frame, crop) {
  const scale = Math.max(crop.width / frame.width, crop.height / frame.height);
  const xInset = Math.max(0, (frame.width - crop.width / scale) / 2);
  const yInset = Math.max(0, (frame.height - crop.height / scale) / 2);
  return {
    x: crop.left - frame.left - xInset * scale,
    y: crop.top - frame.top - yInset * scale,
    scale,
    clipPath: crop.clipPath ?? `inset(${yInset}px ${xInset}px ${yInset}px ${xInset}px)`
  };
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
