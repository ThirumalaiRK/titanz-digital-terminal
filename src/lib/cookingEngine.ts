import { Order } from "@/data/vendorData";

export interface CookingSettings {
    basePrepTime: number; // minutes
    rushMultiplier: number; // 1.25 = 25% increase
    busyMultiplier: number; // 1.1 = 10% increase
    quantityThreshold: number; // items count
    bufferPerExtraItem: number; // minutes
    maxActiveOrdersWarning: number;
}

export const DEFAULT_COOKING_SETTINGS: CookingSettings = {
    basePrepTime: 8,
    rushMultiplier: 1.4,
    busyMultiplier: 1.15,
    quantityThreshold: 3,
    bufferPerExtraItem: 1.5,
    maxActiveOrdersWarning: 15
};

export interface ETAResult {
    min: number;
    max: number;
    status: 'on-track' | 'near-delay' | 'delayed';
    loadState: 'normal' | 'busy' | 'rush';
    bottleneckItem?: string;
}

/**
 * The Brain of the Kitchen.
 * Calculates ETA ranges based on item-level intelligence and batching rules.
 */
export const calculateDecisionEngineETA = (
    order: Order,
    activeOrdersCount: number,
    isRushModeManual: boolean,
    settings: CookingSettings = DEFAULT_COOKING_SETTINGS
): ETAResult => {
    // 1. Determine Load State
    let loadState: 'normal' | 'busy' | 'rush' = 'normal';
    if (isRushModeManual || activeOrdersCount >= settings.maxActiveOrdersWarning) {
        loadState = 'rush';
    } else if (activeOrdersCount > settings.maxActiveOrdersWarning / 2) {
        loadState = 'busy';
    }

    // 2. Parallel Cooking Calculation with Batching Logic
    // "Precision Advantage": The longest item duration dictates the order ETA.
    let maxItemDuration = 0;
    let bottleneckItem = '';

    order.items.forEach(item => {
        // Base prep time (fallback to global default if missing)
        let itemPrep = item.basePrepTime || settings.basePrepTime;

        // Apply item-level batching logic if defined
        // Formula: Base + ((Qty - Threshold) * Buffer)
        if (item.batchSettings && item.batchSettings.threshold > 0 && item.quantity > item.batchSettings.threshold) {
            const extraUnits = item.quantity - item.batchSettings.threshold;
            itemPrep += (extraUnits * item.batchSettings.buffer);
        }

        if (itemPrep > maxItemDuration) {
            maxItemDuration = itemPrep;
            bottleneckItem = item.name;
        }
    });

    let baseMin = maxItemDuration;

    // 3. Load Multiplier
    const multiplier = loadState === 'rush'
        ? settings.rushMultiplier
        : loadState === 'busy'
            ? settings.busyMultiplier
            : 1.0;

    const finalMin = Math.round(baseMin * multiplier);
    const finalMax = Math.round(finalMin * settings.rushMultiplier); // Calibrated range spread

    // 4. Determine Visual Status (Urgency)
    const elapsedMinutes = (new Date().getTime() - new Date(order.createdAt).getTime()) / 60000;
    let status: 'on-track' | 'near-delay' | 'delayed' = 'on-track';

    if (elapsedMinutes > finalMax) {
        status = 'delayed';
    } else if (elapsedMinutes > finalMin) {
        status = 'near-delay';
    }

    return {
        min: finalMin,
        max: finalMax,
        status,
        loadState,
        bottleneckItem
    };
};
