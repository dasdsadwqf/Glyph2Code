export type QvisCluster = {
  center: [number, number];
  guideRadius: number;
  centerRadius: number;
  matches: number[];
};

export type QvisFlower = {
  frame: [number, number];
  colors: string[];
  guideWidth?: number;
  clusters: QvisCluster[];
};

function petalPath(length: number) {
  const neck = .37*length;
  const bulb = .76*length;
  const halfWidth = .34*length;
  const shoulder = .9*length;
  return `M0 0 C${neck} 0 ${neck} ${-halfWidth} ${bulb} ${-halfWidth*.78} C${shoulder} ${-halfWidth*.78} ${length} ${-halfWidth*.45} ${length} 0 C${length} ${halfWidth*.45} ${shoulder} ${halfWidth*.78} ${bulb} ${halfWidth*.78} C${neck} ${halfWidth} ${neck} 0 0 0Z`;
}

export function qvisGeometry(data: QvisFlower) {
  return data.clusters.map(({ center: [x,y], centerRadius, guideRadius, matches }) => {
    const spokes = data.colors.map((_, lane) => {
      const angle = lane*360/data.colors.length;
      const radians = angle*Math.PI/180;
      return { x: x+guideRadius*Math.cos(radians), y: y+guideRadius*Math.sin(radians), angle };
    });
    const petals = spokes.flatMap(({ angle }, lane) => {
      const match = matches[lane];
      if (!Number.isFinite(match) || match <= 0) return [];
      return [{ lane, angle, color: data.colors[lane], path: petalPath(guideRadius*match) }];
    });
    return { x, y, centerRadius, spokes, petals };
  });
}
