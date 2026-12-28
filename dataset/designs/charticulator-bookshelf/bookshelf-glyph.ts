type BookStar = { along: number; depth: number; radius: number; bearing: number; innerRatio: number };

export type BookshelfData = {
  category: 'fiction' | 'nonfiction';
  thickness: number;
  fraction: number;
  x: number[];
  y: number[];
  heading: number[];
  outline: number;
  frame: [number, number];
  star: BookStar | null;
};

function coordinate(coefficients: readonly number[], t: number) {
  return coefficients.reduceRight((value, coefficient) => value * t + coefficient, 0);
}

export function bookshelfPosition(data: BookshelfData, along: number, depth: number) {
  const angle = coordinate(data.heading, along);
  const distance = Math.max(0, Number(data.thickness) || 0) * Math.max(0, Math.min(1, depth));
  return [coordinate(data.x, along) + distance * Math.cos(angle),
    coordinate(data.y, along) + distance * Math.sin(angle)];
}

export function bookshelfStrip(data: BookshelfData, fraction: number) {
  const steps = 48;
  const positions = Array.from({ length: steps + 1 }, (_, i) => i / steps);
  return [...positions.map(along => bookshelfPosition(data, along, 0)),
    ...positions.reverse().map(along => bookshelfPosition(data, along, fraction))];
}

export function bookshelfStar(data: BookshelfData, star: BookStar) {
  const [x, y] = bookshelfPosition(data, star.along, star.depth);
  return Array.from({ length: 10 }, (_, i) => {
    const angle = star.bearing + i * Math.PI / 5;
    const radius = star.radius * (i % 2 ? star.innerRatio : 1);
    return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)];
  });
}
