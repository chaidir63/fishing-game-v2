export function path(c, points, fill, stroke, width = 1) {
  c.beginPath(); c.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
  c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}
export function ellipse(c, x, y, rx, ry, color, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fillStyle = color; c.fill();
}
export function line(c, points, color, width = 1) {
  c.beginPath(); c.moveTo(...points[0]); for (let i = 1; i < points.length; i++) c.lineTo(...points[i]); c.strokeStyle = color; c.lineWidth = width; c.stroke();
}
export function text(c, str, x, y, size = 16, color = '#f9efcd', font = 'sans-serif', align = 'left') {
  c.font = size + 'px ' + font; c.fillStyle = color; c.textAlign = align; c.fillText(str, x, y); c.textAlign = 'left';
}
export function panel(c, x, y, w, h, color = '#102f32', stroke = '#59766b', r = 8) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = color; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.stroke(); }
}
