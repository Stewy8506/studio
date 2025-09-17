'use server';

import { suggestThresholds } from '@/ai/flows/suggest-thresholds';
import type { Sensor, SensorDataPoint } from '@/lib/types';
import type { SuggestThresholdsInput } from '@/ai/flows/suggest-thresholds';

export async function getAIThresholdSuggestions(
  sensor: Sensor,
  sensorData: SensorDataPoint[]
): Promise<{
  suggestedUpperThreshold: number;
  suggestedLowerThreshold: number;
  explanation: string;
}> {
  try {
    const input: SuggestThresholdsInput = {
      sensorType: sensor.type,
      sensorData: sensorData.map(d => `${d.time}: ${d.value}${sensor.unit}`).join('\n'),
    };

    const result = await suggestThresholds(input);
    return result;
  } catch (error) {
    console.error('Error getting AI suggestions:', error);
    throw new Error('Failed to get AI suggestions. Please try again.');
  }
}
