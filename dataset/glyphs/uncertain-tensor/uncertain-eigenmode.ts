import { eigenmodeMesh, type TensorEigenmode, type UncertainTensor } from '../_shared/uncertain-tensor.ts';
import { frontSurface } from '../_shared/surface-raster.ts';

export function eigenmodePixels(data:UncertainTensor,mode:TensorEigenmode) {
  const [width,height]=data.frame;
  const {sheets,triangles}=eigenmodeMesh(data,mode);
  const [red,blue]=sheets.map(vertices=>frontSurface(vertices,triangles,width,height));
  const rgb=[[249,132,104],[119,148,218]];
  const pixels=new Uint8ClampedArray(width*height*4);
  for (let i=0;i<width*height;i++) {
    const warm=Number.isFinite(red.depth[i]);
    const cool=Number.isFinite(blue.depth[i]);
    if (!warm&&!cool) continue;
    const both=warm&&cool;
    const redFront=warm&&(!cool||red.depth[i]>=blue.depth[i]);
    const back=redFront ? 1 : 0;
    const front=1-back;
    const light=[red.brightness[i],blue.brightness[i]];
    const opacity=both ? .77 : .9;
    for (let channel=0;channel<3;channel++) {
      const shade=(layer:number) => {
        const d=light[layer];
        return Math.min(255,rgb[layer][channel]*(.46+.55*d)+79*d**17);
      };
      const underneath=both ? .69*shade(back)+.31*255 : 255;
      pixels[i*4+channel]=opacity*shade(front)+(1-opacity)*underneath;
    }
    pixels[i*4+3]=255;
  }
  return pixels;
}
