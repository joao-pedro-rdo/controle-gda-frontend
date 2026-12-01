export const MAX = 6;
export const STEP = 1.4;
export const CENTER = { scale: 1, x: 0, y: 0 };

const clamp = (value, limit) => Math.min(limit, Math.max(-limit, value));

// Amplia em direção a um ponto (px a partir do centro da moldura) sem deixar a
// foto sair da tela.
export function zoomAt(view, factor, point, frame) {
    const scale = Math.min(MAX, Math.max(1, view.scale * factor));
    if (scale === 1) return CENTER;
    const ratio = scale / view.scale;
    return panTo({ scale, x: point.x - (point.x - view.x) * ratio, y: point.y - (point.y - view.y) * ratio }, frame);
}

export function panTo(view, frame) {
    const limit = (view.scale - 1) / 2;
    return { ...view, x: clamp(view.x, frame.width * limit), y: clamp(view.y, frame.height * limit) };
}
