/**
 * System Hierarchy Mapping
 * Taluka -> Zone -> DMA -> Area
 */

const ALL_TALUKAS = [
    'Central Solapur', 'North Solapur', 'South Solapur',
    'Akkalkot', 'Barshi', 'Karmala',
    'Madha', 'Malshiras', 'Mangalwedha',
    'Mohol', 'Pandharpur', 'Sangola'
];

const ZONE_MAPPING = {
    1: 'Central Zone', 2: 'North Zone', 3: 'South Zone', 4: 'East Zone', 5: 'West Zone',
    6: 'Industrial Zone', 7: 'Residential A', 8: 'Residential B', 9: 'Commercial Zone',
    10: 'Hospital Area', 11: 'School District', 12: 'Market Area', 13: 'Tail-End Zone'
};

/**
 * Returns the full hierarchy for a given zone ID string (e.g., "t1-z1-d1")
 */
export const getHierarchy = (id) => {
    // Expected id format: "talukaName-zoneNumber-dmaNumber"
    // e.g. "Mohol-1-1"
    const parts = id?.split('-');

    if (parts.length === 3) {
        const taluka = parts[0];
        const zoneNum = parseInt(parts[1]);
        const dmaNum = parseInt(parts[2]);
        const zoneName = ZONE_MAPPING[zoneNum] || `Zone ${zoneNum}`;

        return {
            taluka,
            zoneNumber: zoneNum,
            zoneName: zoneName,
            dma: `DMA-${dmaNum}`,
            area: `Area ${taluka}-${zoneNum}-${dmaNum}`,
            fullPath: `${taluka} → ${zoneName} → DMA-${dmaNum} → Area ${taluka}-${zoneNum}-${dmaNum}`
        };
    }

    // Fallback for legacy IDs
    const idNumber = parseInt(id?.split('-')[1]) || 1;
    const taluka = ALL_TALUKAS[idNumber % ALL_TALUKAS.length];
    const zoneNum = (idNumber % 13) + 1;
    const dmaNum = (idNumber % 3) + 1;
    const zoneName = ZONE_MAPPING[zoneNum] || `Zone ${zoneNum}`;

    return {
        taluka,
        zoneNumber: zoneNum,
        zoneName: zoneName,
        dma: `DMA-${dmaNum}`,
        area: `Area ${id}`,
        fullPath: `${taluka} → ${zoneName} → DMA-${dmaNum} → Area ${id}`
    };
};

export const getTalukas = () => ALL_TALUKAS;
