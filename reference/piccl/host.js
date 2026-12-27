
const host = document.querySelector('#render');
window.schedulePiccl = ({record, options}) => {
  host.dataset.state = 'running';
  setTimeout(async () => {
    try {
      const P = window.BenchmarkPiCCL;
      const objects = window.BenchmarkFactory(P, record, options);
      if (!Array.isArray(objects) || !objects.length || !objects.every(item =>
        (Array.isArray(item) ? item[0] instanceof P.GraphicObject && Array.isArray(item[1])
          : item instanceof P.GraphicObject))) throw Error('Expected native PiCCL objects');
      host.replaceChildren();
      await P.show([new P.Rect({x:0,y:0,width:256,height:256,fill:'#ffffff'}), ...objects],
                   host, {padding:0});
      await document.fonts.ready;
      const svg = host.querySelector(':scope > svg');
      const backplate = svg?.children[2];
      if (!backplate || backplate.localName !== 'rect' ||
          backplate.getAttribute('width') !== '256' || backplate.getAttribute('height') !== '256') {
        throw Error('Could not locate the native fixed-canvas backplate');
      }
      const frame = backplate.transform.baseVal.consolidate().matrix;
      const corner = new DOMPoint(0, 256).matrixTransform(frame);
      const opposite = new DOMPoint(256, 0).matrixTransform(frame);
      if (Math.abs(opposite.x - corner.x - 256) > 1e-6 ||
          Math.abs(opposite.y - corner.y - 256) > 1e-6) throw Error('Unexpected backplate transform');
      svg.dataset.nativeView = svg.getAttribute('viewBox');
      svg.setAttribute('viewBox', `${corner.x} ${corner.y} 256 256`);
      svg.setAttribute('width', 256);
      svg.setAttribute('height', 256);
      host.dataset.state = 'ok';
    } catch (error) {
      host.dataset.error = String(error).slice(0, 500);
      host.dataset.state = 'error';
    }
  }, 0);
};
