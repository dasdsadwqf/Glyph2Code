export interface ResidualLobe {
  angle: number;
  length: number;
  halfWidth: number;
  profilePower?: number;
}

export interface HifiveData {
  mode: 'tensor' | 'density' | 'confidence' | 'double-cone' | 'cylinder';
  size: [number, number];
  center: [number, number];
  axisAngle: number;
  axisLength: number;
  axisWidth: number;
  knee: number;
  colors: [string, string];
  lobes: ResidualLobe[];
  sourceEvidence: { figure: number; kernelPower?: number; bootstrapCount?: number; seedRow?: number };
}

export function projectedPole(data: HifiveData) {
  const length = Math.max(0, data.axisLength);
  const width = Math.max(0, data.axisWidth);
  const knee = length * Math.max(0, Math.min(1, data.knee));
  if (data.mode === 'confidence') {
    return `M 0 0 L ${length * .95} ${-width} Q ${length * 1.05} 0 ${length * .95} ${width} Z`;
  }
  if (data.mode === 'double-cone') {
    return `M 0 0 L ${knee} ${-width} L ${length} 0 L ${knee} ${width} Z`;
  }
  if (data.mode === 'cylinder') {
    const rim = Math.min(length * .06, width * .36);
    return `M 0 ${-width} H ${length-rim} Q ${length+rim} 0 ${length-rim} ${width} H 0 Z`;
  }
  return `M 0 0 C ${length * .25} ${-width * 1.2} ${length * .88} ${-width * 1.52} ${length} 0
    C ${length * .88} ${width * 1.52} ${length * .25} ${width * 1.2} 0 0 Z`;
}

export function projectedResidual(lobes: readonly ResidualLobe[]) {
  if (!lobes.length) return '';
  const coordinates = Array.from({ length: 144 }, (_, i) => {
    const degrees = i * 360 / 144;
    const angle = degrees * Math.PI / 180;
    const radius = Math.max(...lobes.map(lobe => {
      const difference = Math.abs(((degrees-lobe.angle+90) % 180+180) % 180-90);
      const halfWidth = Math.max(1, Math.min(89, lobe.halfWidth));
      const fraction = lobe.profilePower ? difference/halfWidth
        : Math.sin(difference*Math.PI/180)/Math.sin(halfWidth*Math.PI/180);
      return Math.max(0, lobe.length) * 2 ** -(fraction ** (lobe.profilePower ?? 2));
    }));
    return `${(radius * Math.cos(angle)).toFixed(3)} ${(radius * Math.sin(angle)).toFixed(3)}`;
  });
  return `M ${coordinates.join(' L ')} Z`;
}
