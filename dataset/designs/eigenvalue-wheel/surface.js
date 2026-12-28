// Adapter appended to the original resolver in this frozen variant.
;((api)=>{
 const original = api.resolve;
 window.GlyphReference = {...api, resolve: request=>{
   if (request.design !== "eigenvalue-wheel-surface") return original(request);
   const result=original({...request, design:"eigenvalue-wheel", record:{statistics:{kind:'moments',...request.record}},
       options:{...request.options, wheel:{zero:[31,55],pixelsPerEigenvalue:30}}});
   return {...result, props:{...result.props, showWheel:false}};
 }};
})(window.GlyphReference);
