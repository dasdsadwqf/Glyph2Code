"""Read transparent RGBA directly from Chromium. Preserve the device-scale viewport."""
import base64
import binascii
import numpy as np

SETUP="""()=>{
  const host=document.querySelector('#render');
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  canvas.style.cssText='display:block;width:256px;height:256px;background:transparent';
  const isCanvas=host.firstElementChild instanceof HTMLCanvasElement;
  if(!isCanvas) {
    canvas.setAttribute('content','drawable');
    host.setAttribute('drawable','');
    host.style.setProperty('background','transparent','important');
    document.body.appendChild(canvas);
    canvas.appendChild(host);
  }
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if (devicePixelRatio!==4 || innerWidth!==256 || innerHeight!==256 || scrollX || scrollY)
    throw Error('Unexpected viewport for transparent rendering');
  if (!ctx || !Uint8Array.prototype.toBase64 || (!isCanvas && (!ctx.drawElementImage || !canvas.requestPaint)))
    throw Error('Direct RGBA needs Chromium with Canvas drawElementImage and requestPaint');
  // Preserve all RGBA bytes. Lossless runs of identical 32-bit pixels reduce the
  // transport volume on Playwright's string channel. No RGB/alpha thresholding.
  const runs=new Uint32Array(2*1024*1024);
  const capture=()=>{
    ctx.clearRect(0,0,1024,1024);
    if (isCanvas) {
      const surface=host.firstElementChild;
      if (!(surface instanceof HTMLCanvasElement) || getComputedStyle(surface).objectFit!=='contain')
        throw Error('Unexpected Canvas surface');
      // Chromium snaps both edges of the fitted content in CSS coordinates.
      const scale = Math.min(256/surface.width,256/surface.height);
      const edge = size=>Math.round((256-size*scale)/2)*4;
      const left=edge(surface.width),top=edge(surface.height);
      const right=Math.round((256+surface.width*scale)/2)*4;
      const bottom=Math.round((256+surface.height*scale)/2)*4;
      // Opaque source buffers use a different interpolation path in software Chromium.
      const source = surface.getContext('2d');
      ctx.imageSmoothingQuality=source?.getContextAttributes().alpha===false?'medium':'low';
      ctx.drawImage(surface,left,top,right-left,bottom-top);
    } else ctx.drawElementImage(host,0,0,1024,1024);
    const data=new Uint32Array(ctx.getImageData(0,0,1024,1024).data.buffer);
    let start=0,used=0;
    for(let i=1;i<=data.length;i++){
      if(i===data.length || data[i]!==data[start]){
        runs[used++]=i-start;runs[used++]=data[start];start=i;
      }
    }
    if(used*4>=data.byteLength)return 'L'+new Uint8Array(data.buffer).toBase64();
    return 'R'+new Uint8Array(runs.buffer,0,used*4).toBase64();
  };
  return async()=>{
    if (document.fonts.status!='loaded') throw Error('Font loading incomplete');
    for (const animation of document.getAnimations()) {
      if (animation.pending || animation.playState==='running') {
        if (Number.isFinite(animation.effect?.getComputedTiming().endTime)) animation.finish();
        else animation.cancel();
      }
    }
    if(isCanvas)return capture();
    await new Promise((resolve,reject)=>{
      const limit=setTimeout(()=>reject(Error('Missing canvas paint event')),4000);
      canvas.onpaint=()=>{clearTimeout(limit);canvas.onpaint=null;resolve()};
      canvas.requestPaint();
    });
    return capture();
  }
}"""

PIXELS=1024*1024

def decode(data):
    """Bad frame data is a transport fault, never a failed submission."""
    if not isinstance(data,str) or not data or len(data)>1+4*((PIXELS*4+2)//3):
        raise RuntimeError('Invalid direct RGBA frame')
    try:
        values=np.frombuffer(base64.b64decode(data[1:],validate=True),'<u4')
    except (ValueError,binascii.Error) as exc:
        raise RuntimeError('Broken RGBA transfer') from exc
    if data[0]=='R':
        counts=values[::2]
        if len(values)%2 or counts.sum()!=PIXELS or not counts.all():
            raise RuntimeError('Invalid RGBA run lengths')
        values=np.repeat(values[1::2],counts)
    elif data[0]!='L' or len(values)!=PIXELS:
        raise RuntimeError('Invalid raw RGBA length')
    return values.view(np.uint8).reshape(1024,1024,4)

def direct(tab):
    if not hasattr(tab,'_glyph_camera'):
        tab._glyph_camera=tab.evaluate_handle(SETUP)
    return decode(tab._glyph_camera.evaluate('capture=>capture()'))
