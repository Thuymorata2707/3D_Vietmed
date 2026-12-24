const epsilon = 1e-7;

export function footprint(item) {
  const angle = item.rotation * Math.PI / 180;
  const c = Math.cos(angle), s = Math.sin(angle);
  const axes = [[c, s], [-s, c]];
  const radius = (x, y) => (item.width * Math.abs(x*c + y*s) + item.length * Math.abs(y*c - x*s)) / 2;
  return { item, axes, radius, halfX: radius(1, 0), halfY: radius(0, 1) };
}

export function constrain(room, item) {
  const { halfX, halfY } = footprint(item);
  const clamp = (v, half, limit) => half * 2 > limit ? limit / 2 : Math.max(half, Math.min(limit - half, v));
  return { x: clamp(item.x, halfX, room.width), y: clamp(item.y, halfY, room.length) };
}

// Two rectangles overlap only if their projections overlap on all four axes.
function overlaps(a, b) {
  if (a.item.kind === "wallAc" || b.item.kind === "wallAc") return false;
  const dx = a.item.x - b.item.x, dy = a.item.y - b.item.y;
  return [...a.axes, ...b.axes].every(([x,y]) =>
    Math.abs(dx*x + dy*y) < a.radius(x,y) + b.radius(x,y) - epsilon);
}

export function layoutIssues(room, placements) {
  const issues = new Set();
  const shapes = placements.map(footprint);
  shapes.forEach((shape, i) => {
    const { item, halfX, halfY } = shape;
    if (item.x - halfX < -epsilon || item.x + halfX > room.width + epsilon ||
        item.y - halfY < -epsilon || item.y + halfY > room.length + epsilon ||
        item.height > room.height) issues.add(item.id);
    for (let j = 0; j < i; j++) {
      if (overlaps(shape, shapes[j])) {
        issues.add(item.id);
        issues.add(shapes[j].item.id);
      }
    }
  });
  return issues;
}
