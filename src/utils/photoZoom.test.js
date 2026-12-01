import { panTo, zoomAt } from "./photoZoom";

const frame = { width: 400, height: 200 };
const center = { x: 0, y: 0 };
const start = { scale: 1, x: 0, y: 0 };

test("aproxima até o limite e volta ao centro ao afastar tudo", () => {
    expect(zoomAt(start, 2, center, frame)).toEqual({ scale: 2, x: 0, y: 0 });
    expect(zoomAt({ scale: 5, x: 10, y: 5 }, 10, center, frame).scale).toBe(6);
    expect(zoomAt({ scale: 1.2, x: 10, y: 5 }, 0.5, center, frame)).toEqual(start);
});

test("mantém parado o ponto sob o cursor", () => {
    expect(zoomAt(start, 2, { x: 50, y: 20 }, frame)).toEqual({ scale: 2, x: -50, y: -20 });
});

test("não deixa arrastar a foto para fora da moldura", () => {
    expect(panTo({ scale: 2, x: 999, y: -999 }, frame)).toEqual({ scale: 2, x: 200, y: -100 });
    expect(panTo({ scale: 1, x: 30, y: 30 }, frame)).toEqual(start);
});
