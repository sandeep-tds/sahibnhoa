export function canvasDensity() { return Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)); }
export function prepareCanvas(canvas, width, height) {
  const density=canvasDensity();canvas.width=Math.round(width*density);canvas.height=Math.round(height*density);const ctx=canvas.getContext('2d');ctx.setTransform(density,0,0,density,0,0);return ctx;
}
