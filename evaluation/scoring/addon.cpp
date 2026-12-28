// Node-API bridge. Runs inside rendering workers. Every pixel buffer belongs to
// Node, and is checked before a native operation. Only exterior() mutates pixels.
#include <node_api.h>
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <vector>
#if defined(_MSC_VER) && defined(_M_X64)
#include <intrin.h>
#endif

extern "C" double metric(const uint8_t*, const uint8_t*, size_t);
extern "C" int needsFlood(const uint32_t*,size_t,size_t);
#ifdef HAVE_AVX2
extern "C" double metricAVX(const uint8_t*,const uint8_t*,size_t);
#endif
static bool supportsAVX2(){
#if defined(HAVE_AVX2) && defined(_MSC_VER)
    int reg[4];
    __cpuid(reg,1);
    if((reg[2] & 0x18000000)!=0x18000000 || (_xgetbv(0)&6)!=6) return false;
    __cpuidex(reg,7,0);
    return (reg[1] & 32)!=0;
#elif defined(HAVE_AVX2)
    return __builtin_cpu_supports("avx2");
#else
    return false;
#endif
}
static const bool avx=supportsAVX2();
static constexpr size_t side=1024, pixels=side*side;
static napi_value fail(napi_env env, const char* message) {
    napi_throw_error(env,nullptr,message);
    return nullptr;
}
static napi_value number(napi_env env,double v){
    napi_value result;
    napi_create_double(env,v,&result);
    return result;
}
static bool bytes(napi_env env,napi_value arg,uint8_t** p,size_t* size){
    napi_typedarray_type type;
    void* buf=nullptr;
    if(napi_get_typedarray_info(env,arg,&type,size,&buf,nullptr,nullptr)!=napi_ok ||
       type!=napi_uint8_array || !buf || !*size || *size>pixels*4) return false;
    *p=static_cast<uint8_t*>(buf);
    return true;
}
static napi_value score(napi_env env,napi_callback_info info){
    size_t count=2,n,m;
    napi_value args[2];
    uint8_t *a,*b;
    napi_get_cb_info(env,info,&count,args,nullptr,nullptr);
    if(count!=2 || !bytes(env,args[0],&a,&n) || !bytes(env,args[1],&b,&m) || n!=m || n%4)
        return fail(env,"Expected equal-sized RGBA buffers");
#ifdef HAVE_AVX2
    if(avx)return number(env,metricAVX(a,b,n/4));
#endif
    return number(env,metric(a,b,n/4));
}
static napi_value expand(napi_env env,napi_callback_info info){
    napi_value arg,result;
    size_t count=1,n;
    uint8_t *src;
    napi_get_cb_info(env,info,&count,&arg,nullptr,nullptr);
    if(count!=1 || !bytes(env,arg,&src,&n) || n%8) return fail(env,"Invalid RGBA runs");
    void *memory;
    if(napi_create_buffer(env,pixels*4,&memory,&result)!=napi_ok)return fail(env,"No memory for RGBA");
    auto dst=static_cast<uint32_t*>(memory);
    size_t pos=0;
    for(size_t j=0;j<n;j+=8) {
        uint32_t len,value;
        memcpy(&len,src+j,4);
        memcpy(&value,src+j+4,4);
        if(len==0 || len>pixels-pos)return fail(env,"Invalid RGBA length");
        std::fill_n(dst+pos,len,value);
        pos+=len;
    }
    if(pos!=pixels)return fail(env,"Truncated RGBA");
    return result;
}
static uint8_t* frame(napi_env env,napi_callback_info info,napi_value& arg){
    size_t count=1,n;
    uint8_t *p;
    napi_get_cb_info(env,info,&count,&arg,nullptr,nullptr);
    return count==1 && bytes(env,arg,&p,&n) && n==4*pixels && uintptr_t(p)%4==0 ? p:nullptr;
}
static napi_value exterior(napi_env env,napi_callback_info info){
    napi_value arg;
    auto p=reinterpret_cast<uint32_t*>(frame(env,info,arg));
    if(!p)return fail(env,"Expected an aligned 1024 square RGBA frame");
    if(!needsFlood(p,side,side))return arg;
    // Mark visited pure white pixels by clearing alpha, preserving the RGB bytes.
    std::vector<unsigned> stack;
    auto visit=[&](unsigned i){if(p[i]==UINT32_MAX){p[i]=0xffffff;stack.push_back(i);}};
    for(unsigned i=0;i<side;++i){
        visit(i); visit(pixels-side+i); visit(i*side); visit(i*side+side-1);
    }
    while(!stack.empty()){
        unsigned i=stack.back();stack.pop_back();
        if(i%side)visit(i-1);
        if((i+1)%side)visit(i+1);
        if(i>=side)visit(i-side);
        if(i+side<pixels)visit(i+side);
    }
    return arg;
}
static napi_value probable(napi_env env,napi_callback_info info){
    napi_value arg,result;
    auto p=reinterpret_cast<uint32_t*>(frame(env,info,arg));
    if(!p)return fail(env,"Expected a full RGBA frame");
    int l=side,t=side,r=-1,b=-1;
    bool white=false;
    for(int y=0;y<int(side);y++)for(int x=0;x<int(side);x++){
        auto a=p[y*side+x];
        if(!(a>>24))continue;
        white|=(a&0xffffff)==0xffffff;
        l=std::min(l,x);r=std::max(r,x);t=std::min(t,y);b=std::max(b,y);
    }
    bool ok=white && r-l>=3 && b-t>=3;
    for(int y=t+1;ok && y<b;y++)for(int x=l+1;x<r;x++)if((p[y*side+x]>>24)!=255){ok=false;break;}
    napi_get_boolean(env,ok,&result);
    return result;
}
// Non-overlapping partials preserve math.fsum rounding in the archived metric.
static napi_value aggregate(napi_env env,napi_callback_info info){
    size_t argc=2;
    napi_value args[2],item;
    uint32_t count;
    double lambda;
    napi_get_cb_info(env,info,&argc,args,nullptr,nullptr);
    if(argc!=2 || napi_get_array_length(env,args[0],&count)!=napi_ok || !count || count>128 ||
       napi_get_value_double(env,args[1],&lambda)!=napi_ok || !(lambda>0 && lambda<=700))
        return fail(env,"Invalid aggregation parameters");
    double partials[128];
    int n=0;
    for(uint32_t i=0;i<count;++i){
        double x;
        if(napi_get_element(env,args[0],i,&item)!=napi_ok || napi_get_value_double(env,item,&x)!=napi_ok || !(x>=0 && x<=1))
            return fail(env,"Loss outside [0,1]");
        x=std::exp(lambda*x);
        int j=0;
        for(int k=0;k<n;k++){
            double y=partials[k];
            if(std::abs(x)<std::abs(y))std::swap(x,y);
            const double hi=x+y,lo=y-(hi-x);
            if(lo!=0)partials[j++]=lo;
            x=hi;
        }
        partials[j++]=x;
        n=j;
    }
    double hi=partials[--n],lo=0;
    while(n){
        double x=hi,y=partials[--n];
        hi=x+y;lo=y-(hi-x);
        if(lo!=0)break;
    }
    if(n && std::signbit(lo)==std::signbit(partials[n-1])){
        double twice=lo+lo,round=hi+twice;
        if(round-hi==twice)hi=round;
    }
    return number(env,std::log(hi/count)/lambda);
}
NAPI_MODULE_INIT(){
    napi_value backend;
    napi_create_string_utf8(env,avx?"avx2":"scalar",NAPI_AUTO_LENGTH,&backend);
    napi_set_named_property(env,exports,"backend",backend);
    auto bind=[&](const char* name,napi_callback fn){
        napi_value v;
        napi_create_function(env,name,NAPI_AUTO_LENGTH,fn,nullptr,&v);
        napi_set_named_property(env,exports,name,v);
    };
    bind("loss",score);bind("expand",expand);bind("exterior",exterior);
    bind("probable",probable);bind("aggregate",aggregate);
    return exports;
}
