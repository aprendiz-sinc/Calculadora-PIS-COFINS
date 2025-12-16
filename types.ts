export enum CalculationType {
  INSUMO = 'INSUMO',
  SEBO = 'SEBO',
  OLEO = 'OLEO'
}

export enum OriginType {
  NACIONAL = 0,
  IMPORTACAO = 1
}

export enum RegionType {
  NORTE_NORDESTE = 'NORTE_NORDESTE',
  SUL_SUDESTE = 'SUL_SUDESTE',
  MARANHAO = 'MARANHAO'
}

export enum IcmsMode {
  AUTO = 'AUTO',
  MANUAL = 'MANUAL'
}

export interface CalculationResult {
  baseCalculation: number;
  icmsValue: number;
  icmsRate: number;
  ipiValue: number;
  pisValue: number;
  cofinsValue: number;
  totalCredit?: number; // For Oil specific logic
}