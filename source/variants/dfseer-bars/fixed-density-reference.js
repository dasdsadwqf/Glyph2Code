// Supply the fixed original density coordinates to the shared DFSeer component.
;(() => {
  const original=GlyphReference.resolve;
  GlyphReference={...GlyphReference,resolve(input) {
    if (!['dfseer-bars','dfseer-circle'].includes(input.design)) return original(input);
    const {samplePositions,...geometry}=input.style.data.density;
    const samples=samplePositions.map((x,i)=>[x,input.record.density.amplitudes[i]]);
    return original({...input,record:{...input.record,density:{...geometry,samples}}});
  }};
})();
