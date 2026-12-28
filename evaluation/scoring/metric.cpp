// Shared exact integer reductions for transparent RGBA. The tail is also the
// portable implementation when compiled without the AVX2 specialization.
#ifdef USE_AVX2
#include <immintrin.h>
#endif
#include <cstdlib>
#include <cstdint>
#include <cstddef>
#include <algorithm>
#ifdef _WIN32
#define EXPORT extern "C" __declspec(dllexport)
#else
#define EXPORT extern "C" __attribute__((visibility("default")))
#endif
#ifdef USE_AVX2
using vec = __m256i;
static inline vec sum_pairs(vec sum, vec x) {
    // Sum even and odd 32 bit contributions into four 64 bit lanes.
    return _mm256_add_epi64(sum, _mm256_add_epi64(
        _mm256_and_si256(x,_mm256_set1_epi64x(0xffffffffLL)),_mm256_srli_epi64(x,32)));
}
static inline uint64_t reduce(vec v) {
    alignas(32) uint64_t out[4];
    _mm256_store_si256((vec*)out,v);
    return out[0]+out[1]+out[2]+out[3];
}
#endif
EXPORT double metric(const uint8_t *r, const uint8_t *g, size_t n) {
    uint64_t both=0,mass=0,color=0;
    size_t k=0;
#ifdef USE_AVX2
    const vec mask = _mm256_set1_epi32(255);
    vec iSum=_mm256_setzero_si256(),uSum=iSum,cSum=iSum;
    for(; k+8<=n; k+=8) {
        vec a=_mm256_loadu_si256((const vec*)(r+4*k)), b=_mm256_loadu_si256((const vec*)(g+4*k));
        vec lo=_mm256_min_epu8(a,b),hi=_mm256_max_epu8(a,b);
        vec alpha=_mm256_srli_epi32(lo,24);
        vec d=_mm256_sub_epi8(hi,lo);
        vec rgb=_mm256_add_epi32(_mm256_and_si256(mask,d),_mm256_add_epi32(
            _mm256_and_si256(mask,_mm256_srli_epi32(d,8)),_mm256_and_si256(mask,_mm256_srli_epi32(d,16))));
        cSum=sum_pairs(cSum,_mm256_mullo_epi32(rgb,alpha));
        uSum=sum_pairs(uSum,_mm256_srli_epi32(hi,24));
        iSum=sum_pairs(iSum,alpha);
    }
    both=reduce(iSum);mass=reduce(uSum);color=reduce(cSum);
#endif
    for(;k<n;k++){
        int a=r[k*4+3],b=g[k*4+3];
        both+=std::min(a,b);mass+=std::max(a,b);
        for(int j=0;j<3;j++)color+=std::min(a,b)*std::abs(int(r[k*4+j])-int(g[k*4+j]));
    }
    if(!mass)return 0.;
    return std::min(1.,(1.-double(both)/double(mass))+double(color)/(765.*double(mass)));
}
EXPORT int needsFlood(const uint32_t *p, size_t w, size_t h) {
    for(size_t x=0;x<w;x++)if(p[x]==UINT32_MAX||p[(h-1)*w+x]==UINT32_MAX)return 1;
    for(size_t y=1;y+1<h;y++)if(p[y*w]==UINT32_MAX||p[y*w+w-1]==UINT32_MAX)return 1;
    return 0;
}
