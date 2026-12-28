// Extracted from both frozen Ovis adapters.
export function adaptRiskRecord(mode, record) {
    if (mode === 'eddy-classification' && 'eddyClassifications' in record) {
        const members = record.eddyClassifications;
        if (!Array.isArray(members) || members.length === 0 || members.some(flag => typeof flag !== 'boolean')) {
            throw new Error('涡旋分类结果须为非空的布尔观测数组');
        }
        const risk = members.filter(Boolean).length / members.length;
        return {
            left: { ...record.left, label: '距最近涡旋中心距离', offset: 0, spread: 1, showMean: true, risk },
            right: { ...record.right, label: '海面高度', offset: 0, spread: 1, showMean: true, risk },
        };
    }
    if (mode === 'sea-level-threshold' && 'densityCm' in record) {
        if (!Number.isFinite(record.criticalSeaLevelCm)) {
            throw new Error('临界海面高度须为明确的有限厘米值');
        }
        const side = {
            label: '海面高度（cm）', density: record.densityCm, halfWidth: 30.7,
            offset: 0, spread: 1, showMean: true,
        };
        return {
            left: side,
            right: side,
            // Renderer's exact piecewise-linear upper-tail integration uses this shared cut.
            riskThreshold: record.criticalSeaLevelCm,
        };
    }
    throw new Error('记录字段与对应论文的风险机制不一致');
}
