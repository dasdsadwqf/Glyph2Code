import { annularPath, polar } from '../_shared/smartadp.ts';

/*! @license Attribution for the original Helveg icon shapes is retained in HELVEG_ICON_NOTICE. */
export const HELVEG_ICON_NOTICE = `Helveg icons, Adam Štěpánek
Source commit 8ac668e310a70b26a2d5e8b3c43af2118da3167f
https://gitlab.com/helveg/helveg/-/tree/8ac668e310a70b26a2d5e8b3c43af2118da3167f/packages/helveg-diagram/icons/helveg

BSD 3-Clause License

Copyright (c) 2020-2025, Adam Štěpánek
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the copyright holder nor the names of its
  contributors may be used to endorse or promote products derived from
  this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
`;

// Original monochrome icon path data. The component preserves the source viewBoxes and even-odd fill rule.
const upstreamIconPaths: Record<string, readonly string[]> = {
  Class: [
    "M6,7l-2,2l-3,-3l5,-5l3,3l-2,2l4,-0l2,-2l2,2l-3,3l-2,-2l-2,-0l-0,5l3,0l2,-2l2,2l-3,3l-2,-2l-3,0l0,-6l-1,-0Zm-0,-4.586l-3.586,3.586c0,-0 1.586,1.586 1.586,1.586l3.586,-3.586l-1.586,-1.586Zm7.586,3.586l-0.586,-0.586c0,0 -1.586,1.586 -1.586,1.586l0.586,0.586l1.586,-1.586Zm-0,6l-0.586,-0.586c0,0 -1.586,1.586 -1.586,1.586l0.586,0.586l1.586,-1.586Z",
  ],
  ClassStatic: [
    "M7,6l4,-0l2,-2l2,2l-3,3l-2,-2l-2,-0l-0,5l3,0l2,-2l2,2l-3,3l-2,-2l-3,0l-0,-6l-1,-0l-2,2l-3,-3l5,-5l3,3l-2,2Z",
  ],
  Constructor: [
    "M3,5.5l5,-3l5,3l0,5l-5,3l-5,-3l0,-5Zm8.525,0.281l-3.525,-2.115l-3.525,2.115l3.525,2.16l3.525,-2.16Zm-7.525,0.878l0,3.275l3.5,2.1l0,-3.275l-3.5,-2.1Zm4.5,5.375l3.5,-2.1l-0,-3.275l-3.5,2.1l0,3.275Z",
    "M13.777,5.916l-0.554,-0.832l1.5,-1l0.554,0.832l-1.5,1Z",
    "M10.447,3.224l-0.894,-0.448l1,-2l0.894,0.448l-1,2Z",
    "M2.777,5.084l-0.554,0.832l-1.5,-1l0.554,-0.832l1.5,1Z",
    "M6.447,2.776l-0.894,0.448l-1,-2l0.894,-0.448l1,2Z",
    "M13.223,10.916l0.554,-0.832l1.5,1l-0.554,0.832l-1.5,-1Z",
    "M9.553,13.224l0.894,-0.448l1,2l-0.894,0.448l-1,-2Z",
    "M2.223,10.084l0.554,0.832l-1.5,1l-0.554,-0.832l1.5,-1Z",
    "M5.553,12.776l0.894,0.448l-1,2l-0.894,-0.448l1,-2Z",
  ],
  DiagnosticError: [
    "M0,2l2,-2l4,0l2,2l-0,4l-2,2l-4,0l-2,-2l0,-4Zm4.5,3.5l-1,0l0,1l1,0l0,-1Zm-0,-4l-1,0l0,3l1,0l-0,-3Z",
  ],
  DiagnosticWarning: [
    "M4,-0l4,8l-8,0l4,-8Zm0.5,3l-1,0l0,2l1,0l0,-2Zm0,3l-1,0l0,1l1,0l0,-1Z",
  ],
  Property: [
    "M8.707,10l-4,4l-1.414,-0l-1.293,-1.293l-0,-1.414l4,-4l-0,-3l2.293,-2.293l3.207,-0l0.354,0.854l-2.354,2.353l0,0.586l0.707,0.707l0.586,0l2.353,-2.354l0.854,0.354l0,3.207l-2.293,2.293l-3,-0Zm2.586,-1l1.707,-1.707l0,-1.586l-1.793,1.793l-1.414,-0l-1.293,-1.293l-0,-1.414l1.793,-1.793l-1.586,0l-1.707,1.707l-0,3l-4,4l0,0.586l0.707,0.707l0.586,0l4,-4l3,-0Z",
  ],
  PropertyStaticPrivate: [
    "M12.5,3.5l0.5,0.5l0,2.707l-2.293,2.293l-3.707,-0l-4,4l-1,-0l-1,-1l0,-1l4,-4l0,-3.707l2.293,-2.293l2.707,-0l0.5,0.5l-2.5,2.5l0,1l1,1l1,-0l2.5,-2.5Z",
    "M14,12l1,0l0,3l-5,0l0,-3l1,0l0,-1.707l0.793,-0.793l1.414,0l0.793,0.793l0,1.707Zm-2,0l1,0l0,-1.293l-0.207,-0.207l-0.586,-0c0,-0 -0.207,0.207 -0.207,0.207l-0,1.293Z",
  ],
  RecordClass: [
    "M2.5,7l-1.5,-1.5l4.5,-4.5l1,1l4.5,0l3.5,3.5l-0,5l-3.5,3.5l-5,0l-0.5,-0.5l-1,1l-2,-2l0.646,-0.646l-0.646,-0.647l0,-4.207Zm2,-0.414l2.586,-2.586l-1.586,-1.586l-3.086,3.086l1.086,1.086l0,4.121l1.104,1.104l-0.69,0.689l0.586,0.586l2.086,-2.086l-0.586,-0.586l-0.689,0.69l-0.811,-0.811l-0,-3.707Zm3,-3.586l1,1l-3,3l-0,2.5l0.5,-0.5l2,2l-1.793,1.793l0.207,0.207l4.172,-0l2.914,-2.914l-0,-4.172l-2.914,-2.914l-3.086,0Z",
    "M8,6.5l1,0l1,1l-0,1l-1,1l-1,0l-1,-1l-0,-1l1,-1Zm-0,1l-0,1l1,0l-0,-1l-1,0Z",
  ],
  Solution: [
    "M2,2l2,-0l1,-1l1,1l2,-0l0,2l-1,1l1,1l0,2l-2,-0l-1,-1l-1,1l-2,-0l0,-2l-1,-1l1,-1l0,-2",
    "M2,9l2,-0l1,-1l1,1l2,-0l0,2l-1,1l1,1l0,2l-2,-0l-1,-1l-1,1l-2,-0l0,-2l-1,-1l1,-1l0,-2",
    "M9,9l2,-0l1,-1l1,1l2,-0l0,2l-1,1l1,1l0,2l-2,-0l-1,-1l-1,1l-2,-0l0,-2l-1,-1l1,-1l0,-2",
    "M9,2l2,-0l1,-1l1,1l2,-0l0,2l-1,1l1,1l0,2l-2,-0l-1,-1l-1,1l-2,-0l0,-2l-1,-1l1,-1l0,-2",
  ],
};

const kinds = ['Solution', 'Project', 'Framework', 'ExternalDependencySource', 'PackageRepository', 'Package',
  'Library', 'Assembly', 'Module', 'Namespace', 'Type', 'TypeParameter', 'Field', 'Property', 'Method', 'Event',
  'Parameter'] as const;
const typeKinds = ['Class', 'Struct', 'Interface', 'Enum', 'Delegate'] as const;
const accessibilities = ['Public', 'Internal', 'Private', 'Protected', 'ProtectedAndInternal', 'ProtectedOrInternal',
  'NotApplicable'] as const;
const diagnosticKinds = ['warning', 'error', 'info', 'hidden'] as const;

export type HelvegEntityKind = typeof kinds[number];
type TypeKind = typeof typeKinds[number];
type Accessibility = typeof accessibilities[number];
type DiagnosticKind = typeof diagnosticKinds[number];
type Severity = 'error' | 'warning' | 'none' | null;
type MemberState = 'known' | 'zero' | 'partial' | 'unknown' | 'inapplicable';
type Point = readonly [number, number];
type Box = readonly [number, number, number, number];

interface Diagnostic {
  id: string;
  severity: DiagnosticKind;
}

interface Descendant {
  id: string;
  diagnostics?: readonly Diagnostic[] | null;
}

export interface HelvegCodeNodeRecord {
  id: string;
  kind: HelvegEntityKind;
  typeKind?: TypeKind | null;
  methodKind?: string | null;
  accessibility?: Accessibility | null;
  isRecord?: boolean | null;
  isStatic?: boolean | null;
  isAbstract?: boolean | null;
  isSealed?: boolean | null;
  collapsed?: boolean | null;
  childCount?: number | null;
  treeHeight?: number | null;
  staticMemberCount?: number | null;
  instanceMemberCount?: number | null;
  diagnostics?: readonly Diagnostic[] | null;
  descendants?: readonly Descendant[] | null;
}

export interface HelvegCodeNodeOptions {
  scale: number;
  scaling: 'linear' | 'sqrt' | 'log';
  phase?: number;
  background?: string;
}

interface Colors {
  foreground: string;
  body: string;
  icon: string;
  staticSlice: string;
  instanceBase: string;
  instanceHatch: string;
  contour: string;
  badge: string;
  shadow: string;
}

interface Placement {
  center: Point;
  size: number;
}

interface Particle extends Placement {
  color: string;
  opacity?: number;
  angle?: number;
}

export interface HelvegCodeNodeDisplay {
  frame: Point;
  center: Point;
  innerRadius: number;
  gap: number;
  memberScale: number;
  iconSize?: number;
  colors?: Partial<Colors>;
  badge?: Placement;
  hatchWidth?: number;
  hatchPhase?: number;
  particles?: readonly Particle[];
  /** Display-only sector measurements for an illustration without confirmed counts. */
  observedRing?: {staticFraction: number; outerRadius: number};
  observedCollapsed?: boolean;
}

export interface HelvegCodeNodeSourceInput {
  inputKind: 'source';
  record: HelvegCodeNodeRecord;
  display: HelvegCodeNodeDisplay;
  sourceEvidence?: unknown;
}

export interface HelvegCodeNodeRecordInput {
  inputKind: 'record';
  record: HelvegCodeNodeRecord;
  options: HelvegCodeNodeOptions;
}

export type HelvegCodeNodeData = HelvegCodeNodeSourceInput | HelvegCodeNodeRecordInput;

interface Icon extends Placement {
  key: string;
  sizeUnits: number;
  color: string;
  paths: readonly string[];
  fallback?: string;
  filled: boolean;
}

interface Slice {
  kind: 'static' | 'instance';
  start: number;
  end: number;
  fill: string;
  path: string;
}

export interface HelvegCodeNodeGeometry {
  inputKind: HelvegCodeNodeData['inputKind'];
  record: HelvegCodeNodeRecord;
  viewBox: Box;
  center: Point;
  background: string;
  colors: Colors;
  innerRadius: number;
  outerRadius: number;
  ringWidth: number;
  ringOrigin: 'counts' | 'observed' | null;
  memberState: MemberState;
  memberCount: number | null;
  staticFraction: number | null;
  slices: Slice[];
  hatchWidth: number;
  hatchPhase: number;
  icon: Icon;
  contour?: {kind: 'sealed' | 'abstract'; path: string};
  directSeverity: Severity;
  descendantSeverity: Severity;
  badge?: Icon;
  shadow?: {center: Point; radius: number; cutoutRadius: number};
  particles: readonly Particle[];
}

const baseSizes: Record<HelvegEntityKind, number> = {
  Solution: 55, Project: 45, Framework: 50, ExternalDependencySource: 50, PackageRepository: 50,
  Package: 45, Library: 40, Assembly: 40, Module: 35, Namespace: 30, Type: 15, TypeParameter: 10,
  Field: 10, Property: 10, Method: 10, Event: 10, Parameter: 5,
};
const hierarchyKinds = new Set<HelvegEntityKind>(['Solution', 'Project', 'Namespace', 'Assembly', 'Module']);
const typeColors: Record<TypeKind, readonly [string, string]> = {
  Class: ['#ce982f', '#e9d2ac'], Struct: ['#a78368', '#cbb09e'], Interface: ['#af914d', '#e3d1ac'],
  Enum: ['#b98448', '#d9bc98'], Delegate: ['#bd8937', '#dfbd86'],
};
const nodeColors: Partial<Record<HelvegEntityKind, readonly [string, string]>> = {
  Solution: ['#470000', '#846060'], Project: ['#750003', '#a97d7e'], Field: ['#1f83ba', '#a4cedf'],
  Property: ['#597f34', '#c8ddb5'], Method: ['#7955b0', '#d4c0e4'], Event: ['#d55d3a', '#efc2ab'],
  Type: typeColors.Class, Parameter: ['#cc5e8b', '#efd0dc'], TypeParameter: ['#9a7b4c', '#e2c9a8'],
};
const maxSvgLength = 33_554_428;
const minSvgSize = 2 ** -20;
const hexColor = (value: unknown): value is string => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value);
const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const svgLength = (value: unknown): value is number => finite(value) && Math.abs(value) <= maxSvgLength &&
  (value === 0 || Math.fround(value) !== 0);
const svgSize = (value: unknown): value is number => svgLength(value) && Math.fround(value) > minSvgSize;
const fraction = (value: unknown): value is number => finite(value) && value >= 0 && value <= 1;
const nameValid = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;

function memberOf<T extends string>(value: unknown, choices: readonly T[]): value is T {
  return typeof value === 'string' && (choices as readonly string[]).includes(value);
}

function point(value: unknown, check = svgLength): value is Point {
  return Array.isArray(value) && value.length === 2 && check(value[0]) && check(value[1]);
}

function count(value: unknown) {
  if (value === null || value === undefined) return null;
  if (!finite(value) || !Number.isSafeInteger(value) || value < 0) throw Error('Helveg 计数须为非负安全整数或 null');
  return value;
}

function flag(value: unknown) {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'boolean') throw Error('Helveg 修饰符须为布尔值或 null');
  return value;
}

function diagnostics(value: readonly Diagnostic[] | null | undefined) {
  if (value === null || value === undefined) return null;
  if (!Array.isArray(value)) throw Error('Helveg 诊断须为列表或 null');
  const seen = new Set<string>();
  return Array.from(value, entry => {
    if (!entry || !nameValid(entry.id) || seen.has(entry.id) || !memberOf(entry.severity, diagnosticKinds))
      throw Error('Helveg 诊断须提供不重复的 id 和有效级别');
    seen.add(entry.id);
    return {id: entry.id, severity: entry.severity};
  });
}

function descendants(value: readonly Descendant[] | null | undefined, root: string) {
  if (value === null || value === undefined) return null;
  if (!Array.isArray(value)) throw Error('Helveg 后代节点须为列表或 null');
  const seen = new Set([root]);
  return Array.from(value, entry => {
    if (!entry || !nameValid(entry.id) || seen.has(entry.id)) throw Error('Helveg 后代实体 id 须唯一且异于当前实体');
    seen.add(entry.id);
    return {id: entry.id, diagnostics: diagnostics(entry.diagnostics)};
  });
}

function readRecord(value: unknown): HelvegCodeNodeRecord {
  const record = value as HelvegCodeNodeRecord | null;
  if (!record || !nameValid(record.id) || !memberOf(record.kind, kinds)) throw Error('Helveg 须提供实体 id 与有效实体类别');
  const {id, kind, typeKind = null, methodKind = null, accessibility = null} = record;
  if (typeKind !== null && (kind !== 'Type' || !memberOf(typeKind, typeKinds)))
    throw Error('Helveg 类型细分类别仅用于 Type');
  if (methodKind !== null && (kind !== 'Method' || !nameValid(methodKind)))
    throw Error('Helveg 方法细分类别仅用于 Method');
  if (accessibility !== null && !memberOf(accessibility, accessibilities)) throw Error('Helveg 访问级别无效');
  const isRecord = flag(record.isRecord), isStatic = flag(record.isStatic);
  const isAbstract = flag(record.isAbstract), isSealed = flag(record.isSealed), collapsed = flag(record.collapsed);
  if (isAbstract && isSealed) throw Error('Helveg abstract 和 sealed 修饰状态不能同时为真');
  if (isRecord && typeKind !== 'Class' && typeKind !== 'Struct') throw Error('Helveg record 仅用于类或结构体');
  const staticMemberCount = count(record.staticMemberCount), instanceMemberCount = count(record.instanceMemberCount);
  if (kind !== 'Type' && (staticMemberCount !== null || instanceMemberCount !== null))
    throw Error('Helveg 静态和实例成员计数仅用于 Type');
  if (isStatic && kind === 'Type' && (instanceMemberCount ?? 0) > 0)
    throw Error('Helveg 静态类不能声明实例成员');
  if (staticMemberCount !== null && instanceMemberCount !== null &&
      !Number.isSafeInteger(staticMemberCount + instanceMemberCount))
    throw Error('Helveg 成员计数总和超出安全范围');
  return {
    id, kind, typeKind, methodKind, accessibility, isRecord, isStatic, isAbstract, isSealed, collapsed,
    childCount: count(record.childCount), treeHeight: count(record.treeHeight), staticMemberCount, instanceMemberCount,
    diagnostics: diagnostics(record.diagnostics), descendants: descendants(record.descendants, id),
  };
}

function readOptions(value: unknown): Required<HelvegCodeNodeOptions> {
  const options = value as HelvegCodeNodeOptions | null;
  if (!options || !svgSize(options.scale) || !memberOf(options.scaling, ['linear', 'sqrt', 'log'] as const))
    throw Error('Helveg 须提供正尺寸比例和 linear、sqrt 或 log 缩放');
  const {scale, scaling, phase = 0, background = '#ffffff'} = options;
  if (!fraction(phase) || !hexColor(background)) throw Error('Helveg 诊断相位或背景色无效');
  return {scale, scaling, phase, background};
}

function makeColorPalette(record: HelvegCodeNodeRecord, calibration?: Partial<Colors>): Colors {
  const [foreground, body] = (record.typeKind ? typeColors[record.typeKind] : nodeColors[record.kind]) ?? ['#414141', '#cccccc'];
  const defaults: Colors = {
    foreground, body, icon: foreground, staticSlice: foreground, instanceBase: body,
    instanceHatch: foreground, contour: foreground, badge: foreground, shadow: foreground,
  };
  if (calibration === undefined) return defaults;
  if (!calibration || typeof calibration !== 'object') throw Error('Helveg 原图 RGB 材质无效');
  const result = {...defaults};
  for (const key of Object.keys(defaults) as (keyof Colors)[]) {
    const value = calibration[key];
    if (value === undefined) continue;
    if (!hexColor(value)) throw Error('Helveg 原图颜色须为有效 RGB');
    result[key] = value;
  }
  return result;
}

function severity(list: readonly Diagnostic[] | null | undefined): Severity {
  if (list == null) return null;
  if (list.some(item => item.severity === 'error')) return 'error';
  return list.some(item => item.severity === 'warning') ? 'warning' : 'none';
}

function descendantSeverity(list: readonly Descendant[] | null | undefined): Severity {
  if (list == null) return null;
  const states = list.map(entry => severity(entry.diagnostics));
  if (states.includes('error')) return 'error';
  if (states.includes('warning')) return 'warning';
  return states.includes(null) ? null : 'none';
}

function members(record: HelvegCodeNodeRecord): {state: MemberState; total: number | null; ratio: number | null} {
  if (record.kind !== 'Type') return {state: 'inapplicable', total: null, ratio: null};
  const a = record.staticMemberCount ?? null, b = record.instanceMemberCount ?? null;
  if (a === null && b === null) return {state: 'unknown', total: null, ratio: null};
  if (a === null || b === null) return {state: 'partial', total: null, ratio: null};
  const total = a + b;
  return {state: total ? 'known' : 'zero', total, ratio: total ? a / total : null};
}

function scaledExtent(value: number, {scale, scaling}: Required<HelvegCodeNodeOptions>) {
  return scale * (scaling === 'linear' ? value : scaling === 'sqrt' ? Math.sqrt(value) : Math.log1p(value));
}

function surfacePath(center: Point, outer: number, inner: number, start: number, end: number) {
  if (end - start > 360 - 1e-10) return [
    annularPath(...center, outer, inner, start, start + 180),
    annularPath(...center, outer, inner, start + 180, end),
  ].join(' ');
  return annularPath(...center, outer, inner, start, end);
}

function donut(center: Point, inner: number, outer: number, ratio: number, gap: number, colors: Colors): Slice[] {
  const staticWidth = 360 * ratio;
  const start = -90 - staticWidth / 2;
  const join = start + staticWidth;
  const seam = ratio > 0 && ratio < 1 ? Math.min(gap / (inner + outer) * 180 / Math.PI, staticWidth / 3, (360 - staticWidth) / 3) : 0;
  const slices: Slice[] = [];
  if (staticWidth > 0) slices.push({kind: 'static', start, end: join, fill: colors.staticSlice,
    path: surfacePath(center, outer, inner, start + seam, join - seam)});
  if (staticWidth < 360) slices.push({kind: 'instance', start: join, end: start + 360, fill: colors.instanceBase,
    path: surfacePath(center, outer, inner, join + seam, start + 360 - seam)});
  return slices;
}

function polygon(center: Point, radius: number, sides: number) {
  return Array.from({length: sides}, (_, index) => polar(...center, radius, index * 360 / sides));
}

function polygonPath(points: readonly {x: number; y: number}[]) {
  return points.map(({x, y}, index) => `${index ? 'L' : 'M'} ${x} ${y}`).join(' ') + ' Z';
}

function polygonContour(record: HelvegCodeNodeRecord, center: Point, inner: number): HelvegCodeNodeGeometry['contour'] {
  const sealed = record.isSealed && (record.typeKind === 'Class' || record.kind === 'Method' || record.kind === 'Property');
  const abstract = record.isAbstract && (record.typeKind === 'Class' || record.kind !== 'Type');
  if (!sealed && !abstract) return undefined;
  const sides = sealed ? 8 : 6;
  const outer = polygon(center, inner * (sealed ? .90 : .85) / Math.cos(Math.PI / sides), sides);
  const innerRing = polygon(center, inner * (sealed ? .82 : .77) / Math.cos(Math.PI / sides), sides);
  if (sealed) return {kind: 'sealed', path: `${polygonPath(outer)} ${polygonPath(innerRing)}`};

  const clip = .32;
  const between = (a: {x: number; y: number}, b: {x: number; y: number}) =>
    ({x: a.x + (b.x - a.x) * clip, y: a.y + (b.y - a.y) * clip});
  const path = outer.map((corner, index) => {
    const previous = (index + sides - 1) % sides, next = (index + 1) % sides;
    const inside = innerRing[index];
    return polygonPath([between(corner, outer[previous]), corner, between(corner, outer[next]),
      between(inside, innerRing[next]), inside, between(inside, innerRing[previous])]);
  }).join(' ');
  return {kind: 'abstract', path};
}

function primaryIconKey(record: HelvegCodeNodeRecord) {
  if (record.kind === 'Type' && record.typeKind === 'Class')
    return record.isRecord ? 'RecordClass' : record.isStatic ? 'ClassStatic' : 'Class';
  if (record.kind === 'Property')
    return record.isStatic ? (record.accessibility === 'Private' ? 'PropertyStaticPrivate' : 'PropertyStatic') : 'Property';
  if (record.kind === 'Method' && record.methodKind === 'Constructor') return 'Constructor';
  return record.typeKind ?? record.kind;
}

const accessMarks: Partial<Record<Accessibility, string>> = {
  Private: 'M14 12H15V15H10V12H11V10.3L11.8 9.5H13.2L14 10.3ZM12 12H13V10.7L12.8 10.5H12.2L12 10.7Z',
  Internal: 'M10 15V10H15V15ZM11 11V14H14V11Z',
  Protected: 'M12.5 9.5L15 10.6V13L12.5 15.5L10 13V10.6ZM12.5 10.7L11 11.3V12.6L12.5 14L14 12.6V11.3Z',
};

function iconFor(record: HelvegCodeNodeRecord, center: Point, size: number, color: string): Icon {
  const key = primaryIconKey(record);
  const paths = key === 'PropertyStatic' ? [upstreamIconPaths.PropertyStaticPrivate[0]] : upstreamIconPaths[key] ?? [];
  const access = record.accessibility === 'ProtectedAndInternal' || record.accessibility === 'ProtectedOrInternal' ?
    'Protected' : record.accessibility;
  const accessMark = key === 'PropertyStaticPrivate' || access == null ? undefined : accessMarks[access];
  return {
    key, sizeUnits: 16, color, center, size, paths: accessMark ? [...paths, accessMark] : [...paths],
    fallback: paths.length ? undefined : key.slice(0, 2), filled: record.isStatic === true,
  };
}

function badgeFor(state: Severity, position: Placement, color: string): Icon | undefined {
  if (state !== 'error' && state !== 'warning') return undefined;
  const key = state === 'error' ? 'DiagnosticError' : 'DiagnosticWarning';
  return {key, sizeUnits: 8, ...position, color, paths: [...upstreamIconPaths[key]], filled: true};
}

function rawParticles(state: Severity, [cx, cy]: Point, radius: number, phase: number): Particle[] {
  if (state !== 'error' && state !== 'warning') return [];
  const count = state === 'error' ? 14 : 10;
  return Array.from({length: count}, (_, index) => {
    const age = (index / count + phase) % 1;
    const spread = .28 + age * .7;
    const x = cx + Math.sin(index * 2.39 + phase * 4) * radius * spread;
    const y = cy - radius * (.77 + 2.35 * age);
    const size = radius * (.08 + .18 * age);
    const smoke = ['#797979', '#595959', '#3c3c3c'];
    const fire = ['#f69b35', '#f1a052', '#777067'];
    return {center: [x, y], size, color: (state === 'error' ? fire : smoke)[Math.min(2, Math.floor(age * 3))],
      opacity: .35 + age * .6, angle: index % 3 === 0 ? -5 : 0};
  });
}

function particlePositions(particles: readonly Particle[]): Particle[] {
  if (!Array.isArray(particles)) throw Error('Helveg 观测烟火粒子须为数组');
  return Array.from(particles, particle => {
    if (!particle || !point(particle.center) || !svgSize(particle.size) || !hexColor(particle.color) ||
        (particle.opacity !== undefined && !fraction(particle.opacity)) ||
        (particle.angle !== undefined && !finite(particle.angle)))
      throw Error('Helveg 烟火粒子的坐标、尺寸或颜色无效');
    return {center: [particle.center[0], particle.center[1]], size: particle.size, color: particle.color,
      opacity: particle.opacity, angle: particle.angle};
  });
}

function layoutForRecord(record: HelvegCodeNodeRecord, options: Required<HelvegCodeNodeOptions>): HelvegCodeNodeDisplay {
  const base = baseSizes[record.kind] + (hierarchyKinds.has(record.kind) ? 5 * (record.treeHeight ?? 0) : 0);
  const total = members(record).total ?? 0;
  const innerRadius = scaledExtent(base, options);
  const ringWidth = scaledExtent(base + total, options) - innerRadius;
  const gap = options.scale;
  const extent = (innerRadius + (total ? gap + ringWidth : 0)) * 1.25;
  const effect = severity(record.diagnostics);
  const headroom = effect === 'warning' || effect === 'error' ? innerRadius * 2.3 : 0;
  const center: Point = [extent + 8, extent + headroom + 8];
  return {
    frame: [2 * extent + 16, 2 * extent + headroom + 16], center, innerRadius, gap,
    memberScale: total ? ringWidth / total : options.scale, hatchWidth: options.scale * 8,
    particles: rawParticles(effect, center, innerRadius, options.phase),
  };
}

function build(
  inputKind: HelvegCodeNodeData['inputKind'], record: HelvegCodeNodeRecord, display: HelvegCodeNodeDisplay, background: string,
): HelvegCodeNodeGeometry {
  if (!display || !point(display.frame, svgSize) || !point(display.center) || !svgSize(display.innerRadius) ||
      !svgLength(display.gap) || display.gap < 0 || !svgSize(display.memberScale))
    throw Error('Helveg 徽标画布、圆心、半径或环宽比例无效');
  const center: Point = [display.center[0], display.center[1]];
  const {frame, innerRadius, gap} = display;
  const colors = makeColorPalette(record, display.colors);
  const measured = display.observedRing;
  const count = members(record);
  if (measured !== undefined && (inputKind !== 'source' || record.kind !== 'Type' || count.total !== null ||
      !measured || !fraction(measured.staticFraction) || !svgSize(measured.outerRadius) ||
      measured.outerRadius <= innerRadius + gap))
    throw Error('Helveg 仅为计数未知的原图类型使用观察环比例');
  const ringWidth = measured ? measured.outerRadius - innerRadius - gap : (count.total ?? 0) * display.memberScale;
  const staticFraction = measured?.staticFraction ?? count.ratio;
  const outerRadius = ringWidth ? innerRadius + gap + ringWidth : innerRadius;
  if (!svgSize(outerRadius) || ![center[0] - outerRadius, center[0] + outerRadius,
      center[1] - outerRadius, center[1] + outerRadius * 1.1].every(svgLength))
    throw Error('Helveg 绘制范围超出 SVG 可用坐标');
  const iconSize = display.iconSize ?? innerRadius * 1.45;
  const hatchWidth = display.hatchWidth ?? innerRadius * .28;
  const hatchPhase = display.hatchPhase ?? 0;
  if (!svgSize(iconSize) || !svgSize(hatchWidth) || !svgLength(hatchPhase))
    throw Error('Helveg 图标尺寸或斜纹设置无效');

  const direct = severity(record.diagnostics);
  const indirect = descendantSeverity(record.descendants);
  const badge = display.badge ?? {center: [center[0] - outerRadius * .76, center[1] - outerRadius * .76] as Point,
    size: innerRadius * .44};
  if (!point(badge.center) || !svgSize(badge.size)) throw Error('Helveg 后代诊断徽标坐标或尺寸无效');
  if (display.observedCollapsed !== undefined &&
      (inputKind !== 'source' || typeof display.observedCollapsed !== 'boolean'))
    throw Error('Helveg 原图折叠指示无效');
  const shadow = display.observedCollapsed ?? (record.collapsed === true && (record.childCount ?? 0) > 0);
  return {
    inputKind, record, viewBox: [0, 0, frame[0], frame[1]], center, colors, background,
    innerRadius, outerRadius, ringWidth, staticFraction, ringOrigin: measured ? 'observed' : ringWidth ? 'counts' : null,
    memberCount: count.total, memberState: count.state,
    slices: ringWidth && staticFraction !== null ? donut(center, innerRadius + gap, outerRadius, staticFraction, gap, colors) : [],
    hatchWidth, hatchPhase,
    icon: iconFor(record, center, iconSize, colors.icon),
    contour: polygonContour(record, center, innerRadius),
    directSeverity: direct, descendantSeverity: indirect,
    badge: badgeFor(indirect, {center: [badge.center[0], badge.center[1]], size: badge.size}, colors.badge),
    shadow: shadow ? {center: [center[0], center[1] + outerRadius * .10], radius: outerRadius,
      cutoutRadius: outerRadius + gap} : undefined,
    particles: direct === 'warning' || direct === 'error' ? particlePositions(display.particles ?? []) : [],
  };
}

export function helvegCodeNodeGeometry(data: HelvegCodeNodeData): HelvegCodeNodeGeometry {
  if (!data || (data.inputKind !== 'source' && data.inputKind !== 'record')) throw Error('Helveg 输入类型无效');
  const record = readRecord(data.record);
  if (data.inputKind === 'source') return build(data.inputKind, record, data.display, '#ffffff');
  const options = readOptions(data.options);
  return build(data.inputKind, record, layoutForRecord(record, options), options.background);
}

export function helvegCodeNodeFromRecord(record: unknown, options: unknown): HelvegCodeNodeRecordInput {
  const input = {inputKind: 'record' as const, record: readRecord(record), options: readOptions(options)};
  helvegCodeNodeGeometry(input);
  return input;
}
