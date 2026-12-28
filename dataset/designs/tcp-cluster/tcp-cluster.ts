type Pair = readonly [number, number];
type Transform = readonly [number, number, number, number, number, number];

interface Sphere {
  center: Pair;
  radius: number;
  light: Pair;
  stops: readonly { offset: number; color: string }[];
  opacity: number;
}

interface ProjectedLinkProfile {
  centerOffset: number;
  fullWidths: readonly Pair[];
  opacity: readonly Pair[];
  edgeSmoothing: number;
}

interface Link {
  start: Pair;
  end: Pair;
  width: number;
  profile?: ProjectedLinkProfile;
  fade?: {
    startOpacity: number;
    startUntil: number;
    endFrom: number;
    endOpacity: number;
  };
}

interface VariabilityBox {
  center: Pair;
  size: Pair;
  color: string;
  edgeSigma?: number;
}

export interface TcpClusterRecordInput {
  inputKind: 'record';
  record: {
    cohesion: number | null;
    variability: { interPatient: number | null; interAssumption: number | null } | null;
    links: readonly { target: string; separation: number | null }[];
  };
  layout: {
    frame: Pair;
    center: Pair;
    peers: readonly { id: string; center: Pair }[];
    color: string;
  };
}

export interface TcpClusterSourceInput {
  inputKind: 'display-proxy';
  sourceKey: string;
  record: null;
  display: {
    frame: Pair;
    nativeToViewport: Transform;
    snapBackgroundToViewportPixels?: boolean;
    background: { size: Pair; color: string };
    sphere: Sphere;
    box: VariabilityBox | null;
    links: readonly Link[];
  };
}

export type TcpClusterInput = TcpClusterRecordInput | TcpClusterSourceInput;

function normalized(value: number | null, name: string): number | null {
  if (value !== null && (!Number.isFinite(value) || value < 0 || value > 1)) {
    throw new RangeError(`${name} requires a finite normalized value from 0 to 1.`);
  }
  return value;
}

function linkPath(link: Link): string {
  const [ax, ay] = link.start;
  const [bx, by] = link.end;
  const length = Math.hypot(bx - ax, by - ay);
  if (length === 0) throw new RangeError('Each connector requires two distinct projected positions.');
  const nx = (ay - by) / length * link.width;
  const ny = (bx - ax) / length * link.width;
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  return `M${ax} ${ay} Q${mx + nx} ${my + ny} ${bx} ${by} Q${mx - nx} ${my - ny} ${ax} ${ay} Z`;
}

function displayLink(link: Link) {
  const profile = link.profile;
  if (!profile) return { ...link, path: linkPath(link), edgeKernel: undefined };
  const { centerOffset, fullWidths, opacity, edgeSmoothing } = profile;
  const completeProfile = (steps: readonly Pair[], maximum: number) =>
    steps.length >= 2 && steps[0]?.[0] === 0 && steps.at(-1)?.[0] === 1 &&
    steps.every(([position, value], i) => Number.isFinite(position) && Number.isFinite(value)
      && value >= 0 && value <= maximum && (i === 0 || position > steps[i-1]![0]));
  if (!Number.isFinite(centerOffset) || !completeProfile(fullWidths, Infinity) || !completeProfile(opacity, 1)
      || !Number.isFinite(edgeSmoothing) || edgeSmoothing < 0 || edgeSmoothing > .25) {
    throw new RangeError('Invalid projected connector profile.');
  }
  const [ax, ay] = link.start;
  const dx = link.end[0]-ax, dy = link.end[1]-ay;
  const distance = Math.hypot(dx, dy);
  if (!Number.isFinite(distance) || distance === 0) throw new RangeError('A connector requires two distinct projected positions.');
  const nx = -dy/distance, ny = dx/distance;
  const points = (side: number) => fullWidths.map(([t, width]) => {
    const across = centerOffset + side*width/2;
    return `${ax+t*dx+across*nx} ${ay+t*dy+across*ny}`;
  });
  const path = `M${points(1).concat(points(-1).reverse()).join(' L')} Z`;
  const weights = [edgeSmoothing, 1-2*edgeSmoothing, edgeSmoothing];
  const edgeKernel = edgeSmoothing ? weights.flatMap(y => weights.map(x => y*x)).join(' ') : undefined;
  return { ...link, path, edgeKernel };
}

function sourceBackground(display: TcpClusterSourceInput['display']) {
  const { background, nativeToViewport } = display;
  if (!display.snapBackgroundToViewportPixels) return { ...background, origin: [0, 0] as Pair };
  const [sx, shearY, shearX, sy, tx, ty] = nativeToViewport;
  if (!nativeToViewport.every(Number.isFinite) || sx <= 0 || sy <= 0 || shearX || shearY) {
    throw new RangeError('Source background snapping requires a positive axis-aligned transform.');
  }
  const left = Math.floor(tx), top = Math.floor(ty);
  const right = Math.ceil(tx+background.size[0]*sx), bottom = Math.ceil(ty+background.size[1]*sy);
  return { color: background.color, origin: [(left-tx)/sx, (top-ty)/sy] as Pair,
    size: [(right-left)/sx, (bottom-top)/sy] as Pair };
}

export function tcpClusterGeometry(data: TcpClusterInput) {
  if (data.inputKind === 'display-proxy') {
    const { display } = data;
    const { box } = display;
    if (box?.edgeSigma !== undefined && (!Number.isFinite(box.edgeSigma) || box.edgeSigma < 0 || box.edgeSigma > 3)) {
      throw new RangeError('Invalid published variability-box edge spread.');
    }
    return { ...display, background: sourceBackground(display), links: display.links.map(displayLink) };
  }
  const { frame, center, color, peers } = data.layout;
  const { record } = data;
  const cohesion = normalized(record.cohesion, 'cohesion');
  const axial = normalized(record.variability?.interPatient ?? null, 'interPatient');
  const vertical = normalized(record.variability?.interAssumption ?? null, 'interAssumption');
  const sphere: Sphere | null = cohesion === null ? null : {
    center,
    radius: 34 - 16 * cohesion,
    light: [center[0], center[1] - 3],
    stops: [
      { offset: 0, color },
      { offset: 0.72, color },
      { offset: 1, color: '#202020' },
    ],
    opacity: 0.25 + 0.73 * cohesion,
  };
  const box: VariabilityBox | null = axial === null || vertical === null || axial === 0 || vertical === 0
    ? null : { center, size: [20 * axial, 20 * vertical] as Pair, color };
  const links = record.links.flatMap(({ target, separation }) => {
    const value = normalized(separation, 'separation');
    if (value === null) return [];
    const peer = peers.find(peer => peer.id === target);
    if (!peer) throw new RangeError(`No projected center for peer ${target}.`);
    const link: Link = { start: center, end: peer.center, width: 11 - 10 * value };
    return [displayLink(link)];
  });
  return { frame, nativeToViewport: null, background: { size: frame, origin: [0, 0] as Pair, color: '#3d3d3d' },
    sphere, box, links };
}
