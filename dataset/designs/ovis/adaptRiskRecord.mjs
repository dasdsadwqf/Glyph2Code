// Extracted from both frozen Ovis adapters.
export function adaptRiskRecord(mode, record) {
    if (mode === 'eddy-classification' && 'eddyClassifications' in record) {
        const members = record.eddyClassifications;
        if (!Array.isArray(members) || members.length === 0 || members.some(flag => typeof flag !== 'boolean')) {
            throw new Error('Vortex classifications must be a nonempty array of Boolean observations');
        }
        const risk = members.filter(Boolean).length / members.length;
        return {
            left: { ...record.left, label: 'Distance to the nearest vortex center', offset: 0, spread: 1, showMean: true, risk },
            right: { ...record.right, label: 'Sea surface height', offset: 0, spread: 1, showMean: true, risk },
        };
    }
    if (mode === 'sea-level-threshold' && 'densityCm' in record) {
        if (!Number.isFinite(record.criticalSeaLevelCm)) {
            throw new Error('Critical sea surface height must be finite in centimeters');
        }
        const side = {
            label: 'Sea surface height (cm)', density: record.densityCm, halfWidth: 30.7,
            offset: 0, spread: 1, showMean: true,
        };
        return {
            left: side,
            right: side,
            // Renderer's exact piecewise-linear upper-tail integration uses this shared cut.
            riskThreshold: record.criticalSeaLevelCm,
        };
    }
    throw new Error('Record fields disagree with the risk mechanism in the corresponding paper');
}
