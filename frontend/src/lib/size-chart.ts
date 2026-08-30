import type { SizeChart } from '@/lib/types';

export const DEFAULT_SIZE_CHART: SizeChart = {
  intro:
    'Use the chart below to decide which size to order. Measurements are body measurements in inches. If you need advice on a particular piece, message us on WhatsApp.',
  measureBust:
    'Measure your chest over the fullest part of your bust, keeping the tape level and snug but not tight.',
  measureWaist:
    'Measure around the narrowest point of your waist, usually just above the navel.',
  measureHips:
    'Measure at the fullest part of your hips while standing with your heels together.',
  note: 'Between sizes? Size up for a more relaxed ethnic wear fit. Slight variation between pieces is normal in hand-finished garments.',
  unit: 'in',
  rows: [
    { id: 'sc-xs', size: 'XS', bust: '32', waist: '26', hips: '34' },
    { id: 'sc-s', size: 'S', bust: '34', waist: '28', hips: '36' },
    { id: 'sc-m', size: 'M', bust: '36', waist: '30', hips: '38' },
    { id: 'sc-l', size: 'L', bust: '38', waist: '32', hips: '40' },
    { id: 'sc-xl', size: 'XL', bust: '40', waist: '34', hips: '42' },
    { id: 'sc-xxl', size: 'XXL', bust: '42', waist: '36', hips: '44' },
  ],
};

export function resolveSizeChart(chart?: SizeChart | null): SizeChart {
  if (!chart?.rows?.length) return DEFAULT_SIZE_CHART;

  return {
    intro: chart.intro || DEFAULT_SIZE_CHART.intro,
    measureBust: chart.measureBust || DEFAULT_SIZE_CHART.measureBust,
    measureWaist: chart.measureWaist || DEFAULT_SIZE_CHART.measureWaist,
    measureHips: chart.measureHips || DEFAULT_SIZE_CHART.measureHips,
    note: chart.note || DEFAULT_SIZE_CHART.note,
    unit: chart.unit || 'in',
    rows: chart.rows,
  };
}
