import { CalculationType, RegionType } from './types';

export const PIS_RATES = {
  [CalculationType.INSUMO]: 0.0165,
  [CalculationType.SEBO]: 0.0066,
  [CalculationType.OLEO]: 0, // Not used in standard flow per prompt
};

export const COFINS_RATES = {
  [CalculationType.INSUMO]: 0.076,
  [CalculationType.SEBO]: 0.0304,
  [CalculationType.OLEO]: 0, // Not used in standard flow per prompt
};

export const REGIONAL_ICMS_RATES = {
  [RegionType.NORTE_NORDESTE]: 0.12,
  [RegionType.SUL_SUDESTE]: 0.07,
  [RegionType.MARANHAO]: 0.23,
};

export const IMPORT_ICMS_RATE = 0.04;