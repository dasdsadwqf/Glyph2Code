(function(){const exports={}; const require=(name)=>{if(name==="vue")return Vue;throw Error("Unsupported module");};
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vue_1 = require("vue");
const vue_2 = require("vue");
const _hoisted_1 = ["data-box-top", "aria-label"];
const _hoisted_2 = ["stroke-width"];
const _hoisted_3 = ["d"];
const _hoisted_4 = ["d"];
const _hoisted_5 = ["transform"];
const vue_3 = require("vue");
const bottom = 40.6;
const width = 6.2;
exports.default = (0, vue_1.defineComponent)({
    __name: 'DataQuiltCalorieBoxGlyph',
    props: {
        record: { type: Object, required: true }
    },
    setup(__props) {
        const scale = width / 100;
        const seam = width * 0.31;
        const capDepth = width * 0.32;
        const height = (0, vue_3.computed)(() => 12.1 + 25.7 * __props.record.normalizedCalories);
        const top = (0, vue_3.computed)(() => bottom - height.value);
        return (_ctx, _cache) => {
            return ((0, vue_2.openBlock)(), (0, vue_2.createElementBlock)("svg", {
                class: "dataquilt-juice-box-glyph",
                viewBox: "0 0 9.2 41.6",
                role: "img",
                "data-box-top": top.value,
                "data-box-bottom": bottom,
                "data-box-width": width,
                "aria-label": `果汁 ${__props.record.juiceId}，归一化热量显示值 ${__props.record.normalizedCalories}`
            }, [
                (0, vue_2.createElementVNode)("g", {
                    transform: "translate(0.8 0)",
                    stroke: "#2f2809",
                    "stroke-width": scale * 3,
                    "stroke-linejoin": "round",
                    "stroke-linecap": "round"
                }, [
                    (0, vue_2.createElementVNode)("path", {
                        "data-quilt-box-side": "",
                        d: `M0 ${top.value + capDepth * .76}
        L${seam} ${top.value + capDepth * 1.38} V${bottom}
        Q${seam * .65} ${bottom - capDepth * .1} 0 ${bottom - capDepth * .68}Z`,
                        fill: "#f0b904"
                    }, null, 8 /* PROPS */, _hoisted_3),
                    (0, vue_2.createElementVNode)("path", {
                        "data-quilt-box-front": "",
                        d: `M${seam} ${top.value + capDepth * 1.38}
        L${width} ${top.value + capDepth * .45} V${bottom - capDepth * .76}
        Q${width * .58} ${bottom - capDepth * .14} ${seam} ${bottom}Z`,
                        fill: "#f3c200"
                    }, null, 8 /* PROPS */, _hoisted_4),
                    (0, vue_2.createElementVNode)("g", {
                        "data-quilt-box-cap": "",
                        transform: `translate(0 ${top.value}) scale(${scale})`,
                        "stroke-width": "3"
                    }, [...(_cache[0] || (_cache[0] = [
                            (0, vue_2.createStaticVNode)("<path d=\"M0 24L66 0L100 14L31 44Z\" fill=\"#ffd518\"></path><path d=\"M0 24L31 44L13 58Z\" fill=\"#f6c410\"></path><path d=\"M13 58L18 35L31 44M18 35L27 30\" fill=\"none\"></path><path d=\"M68 11L82-26Q83-29 86-28L117-16\" fill=\"none\" stroke=\"#666660\" stroke-width=\"7\"></path><path d=\"M68 11L82-26Q83-29 86-28L117-16\" fill=\"none\" stroke=\"#c4c6bf\" stroke-width=\"4\"></path>", 5)
                        ]))], 8 /* PROPS */, _hoisted_5)
                ], 8 /* PROPS */, _hoisted_2)
            ], 8 /* PROPS */, _hoisted_1));
        };
    }
});

window.GlyphSubmission=exports.default;})()
window.GlyphReference={resolve:({record})=>({component:window.GlyphSubmission,props:{record}})};
