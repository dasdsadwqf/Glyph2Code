const communities = { red:'#ba2a2b',orange:'#ce8b33',green:'#3fab35',blue:'#2a4b9e' };
export type NetSetCommunity = keyof typeof communities;
export const netSetCommunities = Object.keys(communities) as NetSetCommunity[];
export const selectionColor = '#e2c35e';
export const connectorColor = '#696a6b';

interface NetSetFrame {
  frame: [number, number];
  center: [number, number];
  reference: [number, number, number, number];
  community: NetSetCommunity;
}
export type NetSetNode = NetSetFrame & {
  mode:'node';
  radius:number;
  ringWidth:number;
  selected:boolean;
};
export type NetSetCell = NetSetFrame & {
  mode:'cell';
  radii:[number,number];
  member:boolean;
  linkLeft:boolean;
  linkRight:boolean;
  linkWidth:number;
  selectedRow:boolean;
};
export type NetSetData = NetSetNode | NetSetCell;

export const communityColor = (community: NetSetCommunity) => communities[community];

export function cellLayers(data: NetSetCell) {
  return {
    background: data.selectedRow ? '#f0e1ae' : undefined,
    disc: data.member ? communityColor(data.community) : '#bbbbbb',
    discAboveLink: data.member,
    link: [data.linkLeft ? 0 : data.center[0], data.linkRight ? data.frame[0] : data.center[0]],
  };
}
