import React, { useState, useMemo, useEffect } from 'react';
import { RotateCcw } from 'lucide-react';
import { 
  CalculationType, 
  OriginType, 
  RegionType, 
  IcmsMode, 
  CalculationResult 
} from '../types';
import { 
  PIS_RATES, 
  COFINS_RATES, 
  REGIONAL_ICMS_RATES, 
  IMPORT_ICMS_RATE 
} from '../constants';
import { formatCurrency, formatPercentage } from './Formatters';

interface TaxCalculatorProps {
  type: CalculationType;
}

export const TaxCalculator: React.FC<TaxCalculatorProps> = ({ type }) => {
  // --- State ---
  const [notaFiscal, setNotaFiscal] = useState<number | ''>('');
  const [ipi, setIpi] = useState<number | ''>('');
  const [icmsMode, setIcmsMode] = useState<IcmsMode>(IcmsMode.AUTO);
  const [icmsOrigin, setIcmsOrigin] = useState<OriginType>(OriginType.NACIONAL);
  const [icmsRegion, setIcmsRegion] = useState<RegionType>(RegionType.SUL_SUDESTE);
  const [manualIcmsValue, setManualIcmsValue] = useState<number | ''>('');

  // --- Effects ---
  // Force Auto mode when switching to OLEO
  useEffect(() => {
    if (type === CalculationType.OLEO) {
      setIcmsMode(IcmsMode.AUTO);
    }
  }, [type]);

  // --- Logic ---
  const result: CalculationResult | null = useMemo(() => {
    const notaValue = Number(notaFiscal) || 0;
    const ipiValue = Number(ipi) || 0;
    
    // 1. Determine ICMS
    let calculatedIcmsRate = 0;
    let calculatedIcmsValue = 0;

    if (icmsMode === IcmsMode.MANUAL) {
      // In Manual Mode: User inputs the VALUE in Reais
      calculatedIcmsValue = Number(manualIcmsValue) || 0;
      
      // We calculate the effective rate just for display purposes
      if (notaValue > 0) {
        calculatedIcmsRate = calculatedIcmsValue / notaValue;
      }
    } else {
      // In Auto Mode: User selects inputs to determine the RATE, then we calc Value
      if (icmsOrigin === OriginType.IMPORTACAO) {
        calculatedIcmsRate = IMPORT_ICMS_RATE;
      } else {
        calculatedIcmsRate = REGIONAL_ICMS_RATES[icmsRegion];
      }
      calculatedIcmsValue = notaValue * calculatedIcmsRate;
    }

    // 2. Calculation Flows
    if (type === CalculationType.OLEO) {
      // For Oil: The result is the Credit itself.
      // If Auto: Nota * Rate = Value.
      // If Manual: Value is input directly.
      return {
        baseCalculation: 0,
        icmsValue: calculatedIcmsValue,
        icmsRate: calculatedIcmsRate,
        ipiValue: 0,
        pisValue: 0,
        cofinsValue: 0,
        totalCredit: calculatedIcmsValue
      };
    } else {
      // For Insumos/Sebo: Base = Nota - ICMS Value - IPI
      const baseCalc = Math.max(0, notaValue - calculatedIcmsValue - ipiValue);
      const pisRate = PIS_RATES[type];
      const cofinsRate = COFINS_RATES[type];

      return {
        baseCalculation: baseCalc,
        icmsValue: calculatedIcmsValue,
        icmsRate: calculatedIcmsRate,
        ipiValue: ipiValue,
        pisValue: baseCalc * pisRate,
        cofinsValue: baseCalc * cofinsRate
      };
    }
  }, [type, notaFiscal, ipi, icmsMode, icmsOrigin, icmsRegion, manualIcmsValue]);

  // --- Handlers ---
  const handleMoneyInput = (setter: React.Dispatch<React.SetStateAction<number | ''>>, value: string) => {
    const numberVal = parseFloat(value);
    setter(isNaN(numberVal) ? '' : numberVal);
  };

  const handleClear = () => {
    setNotaFiscal('');
    setIpi('');
    setIcmsMode(IcmsMode.AUTO);
    setIcmsOrigin(OriginType.NACIONAL);
    setIcmsRegion(RegionType.SUL_SUDESTE);
    setManualIcmsValue('');
  };

  return (
    <div className="flex flex-col md:flex-row">
      {/* --- Left Column: Inputs --- */}
      <div className="flex-1 p-8 md:p-10 space-y-8 bg-white relative">
        
        {/* Header with Clear Button */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-gray-700">Dados da Nota</h2>
          <button 
            onClick={handleClear}
            className="flex items-center gap-2 text-xs font-medium text-gray-400 hover:text-red-500 transition-colors px-3 py-1.5 rounded-full hover:bg-red-50"
            title="Limpar todos os campos"
          >
            <RotateCcw size={14} />
            Limpar Campos
          </button>
        </div>

        {/* Inputs Group */}
        <div className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              Valor da Nota Fiscal
            </label>
            <div className="relative group">
              <span className="absolute left-0 top-1/2 -translate-y-1/2 text-emerald-300 font-medium group-focus-within:text-emerald-600 transition-colors">R$</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={notaFiscal}
                onChange={(e) => handleMoneyInput(setNotaFiscal, e.target.value)}
                className="w-full pl-8 pr-4 py-2 bg-transparent border-b-2 border-emerald-100 focus:border-emerald-500 outline-none text-xl font-medium text-emerald-900 transition-colors placeholder-gray-200"
                placeholder="0,00"
              />
            </div>
          </div>

          {type !== CalculationType.OLEO && (
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                Valor do IPI
              </label>
              <div className="relative group">
                <span className="absolute left-0 top-1/2 -translate-y-1/2 text-emerald-300 font-medium group-focus-within:text-emerald-600 transition-colors">R$</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={ipi}
                  onChange={(e) => handleMoneyInput(setIpi, e.target.value)}
                  className="w-full pl-8 pr-4 py-2 bg-transparent border-b-2 border-emerald-100 focus:border-emerald-500 outline-none text-xl font-medium text-emerald-900 transition-colors placeholder-gray-200"
                  placeholder="0,00"
                />
              </div>
            </div>
          )}
        </div>

        {/* Config Toggle */}
        <div className="pt-2 border-t border-gray-100 mt-8">
           <div className="flex items-center justify-between mb-4 mt-4">
              <span className="text-sm font-semibold text-gray-700">Configuração ICMS</span>
              
              {/* Only show toggle if NOT Oleo */}
              {type !== CalculationType.OLEO && (
                <div className="flex bg-emerald-50 rounded-lg p-1">
                   <button 
                      onClick={() => setIcmsMode(IcmsMode.AUTO)}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${icmsMode === IcmsMode.AUTO ? 'bg-white text-emerald-700 shadow-sm' : 'text-emerald-900/40 hover:text-emerald-700'}`}
                   >
                      Auto
                   </button>
                   <button 
                      onClick={() => setIcmsMode(IcmsMode.MANUAL)}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${icmsMode === IcmsMode.MANUAL ? 'bg-white text-emerald-700 shadow-sm' : 'text-emerald-900/40 hover:text-emerald-700'}`}
                   >
                      Manual
                   </button>
                </div>
              )}
           </div>

           {icmsMode === IcmsMode.MANUAL ? (
             <div className="relative group animate-in fade-in duration-300">
               <span className="absolute left-0 top-1/2 -translate-y-1/2 text-emerald-300 font-medium group-focus-within:text-emerald-600">R$</span>
               <input
                 type="number"
                 min="0"
                 step="0.01"
                 value={manualIcmsValue}
                 onChange={(e) => handleMoneyInput(setManualIcmsValue, e.target.value)}
                 className="w-full pl-8 pr-4 py-2 bg-transparent border-b-2 border-emerald-100 focus:border-emerald-500 outline-none text-lg text-gray-700 placeholder-gray-300"
                 placeholder="Valor do ICMS (Reais)"
               />
               <p className="text-[10px] text-emerald-600/60 mt-1 ml-1">Informe o valor total do ICMS em Reais</p>
             </div>
           ) : (
             <div className="space-y-4 animate-in fade-in duration-300">
                <div className="flex gap-4">
                   <label className="flex items-center gap-2 cursor-pointer">
                      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${icmsOrigin === OriginType.NACIONAL ? 'border-emerald-500' : 'border-gray-300'}`}>
                         {icmsOrigin === OriginType.NACIONAL && <div className="w-2 h-2 rounded-full bg-emerald-500" />}
                      </div>
                      <input type="radio" className="hidden" checked={icmsOrigin === OriginType.NACIONAL} onChange={() => setIcmsOrigin(OriginType.NACIONAL)} />
                      <span className={`text-sm ${icmsOrigin === OriginType.NACIONAL ? 'text-emerald-800 font-medium' : 'text-gray-500'}`}>Nacional</span>
                   </label>
                   <label className="flex items-center gap-2 cursor-pointer">
                      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${icmsOrigin === OriginType.IMPORTACAO ? 'border-emerald-500' : 'border-gray-300'}`}>
                         {icmsOrigin === OriginType.IMPORTACAO && <div className="w-2 h-2 rounded-full bg-emerald-500" />}
                      </div>
                      <input type="radio" className="hidden" checked={icmsOrigin === OriginType.IMPORTACAO} onChange={() => setIcmsOrigin(OriginType.IMPORTACAO)} />
                      <span className={`text-sm ${icmsOrigin === OriginType.IMPORTACAO ? 'text-emerald-800 font-medium' : 'text-gray-500'}`}>Importação (4%)</span>
                   </label>
                </div>

                {icmsOrigin === OriginType.NACIONAL && (
                  <div className="relative">
                    <select
                      value={icmsRegion}
                      onChange={(e) => setIcmsRegion(e.target.value as RegionType)}
                      className="w-full appearance-none bg-emerald-50/50 border border-emerald-100 text-gray-700 text-sm rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                      <option value={RegionType.SUL_SUDESTE}>Sul / Sudeste (7%)</option>
                      <option value={RegionType.NORTE_NORDESTE}>Norte / Nordeste (12%)</option>
                      <option value={RegionType.MARANHAO}>Maranhão (23%)</option>
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-500">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                    </div>
                  </div>
                )}
             </div>
           )}
        </div>
      </div>

      {/* --- Right Column: Results --- */}
      <div className="md:w-96 bg-emerald-50/50 p-8 md:p-10 border-t md:border-t-0 md:border-l border-emerald-100 flex flex-col justify-center relative overflow-hidden">
        {/* Decorative Background Blob */}
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-emerald-200/20 rounded-full blur-3xl pointer-events-none"></div>
        
        <h3 className="text-xs font-bold text-emerald-800/40 uppercase tracking-widest mb-8 relative z-10">
          Resumo do Cálculo
        </h3>

        <div className="space-y-4 text-sm relative z-10">
          
          {type !== CalculationType.OLEO && (
            <>
              {/* Calculation Breakdown */}
              <div className="space-y-2 pb-6 border-b border-emerald-200/50">
                <div className="flex justify-between text-gray-500">
                  <span>Nota Fiscal</span>
                  <span className="font-medium text-gray-700">{formatCurrency(Number(notaFiscal) || 0)}</span>
                </div>
                <div className="flex justify-between text-red-400">
                  <span>
                     (-) ICMS
                     {icmsMode === IcmsMode.AUTO && <span className="text-xs opacity-75 ml-1">({formatPercentage(result?.icmsRate || 0)})</span>}
                  </span>
                  <span>{formatCurrency(result?.icmsValue || 0)}</span>
                </div>
                <div className="flex justify-between text-red-400">
                  <span>(-) IPI</span>
                  <span>{formatCurrency(result?.ipiValue || 0)}</span>
                </div>
                
                <div className="flex justify-between items-center pt-2 mt-2">
                  <span className="text-emerald-900 font-semibold">Base de Cálculo</span>
                  <span className="text-emerald-900 font-bold bg-emerald-100 px-2 py-0.5 rounded">
                    {formatCurrency(result?.baseCalculation || 0)}
                  </span>
                </div>
              </div>

              {/* Final Results */}
              <div className="pt-4 space-y-6">
                 <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium text-gray-500">PIS</span>
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-100/50 px-1.5 py-0.5 rounded border border-emerald-100">
                        {formatPercentage(PIS_RATES[type])}
                      </span>
                    </div>
                    <div className="text-3xl font-semibold text-emerald-700 tracking-tight">
                      {formatCurrency(result?.pisValue || 0)}
                    </div>
                 </div>
                 
                 <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium text-gray-500">COFINS</span>
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-100/50 px-1.5 py-0.5 rounded border border-emerald-100">
                        {formatPercentage(COFINS_RATES[type])}
                      </span>
                    </div>
                    <div className="text-3xl font-semibold text-emerald-700 tracking-tight">
                      {formatCurrency(result?.cofinsValue || 0)}
                    </div>
                 </div>
              </div>
            </>
          )}

          {type === CalculationType.OLEO && (
             <div className="py-4">
                <p className="text-gray-500 mb-6 text-center text-xs uppercase tracking-wide">
                  Cálculo Direto (Nota × ICMS)
                </p>
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-emerald-100 text-center">
                  <span className="block text-emerald-500 text-xs font-bold uppercase mb-1">Total Crédito</span>
                  <span className="block text-sm text-gray-400 mb-2">
                     ICMS: {formatPercentage(result?.icmsRate || 0)}
                  </span>
                  <span className="block text-4xl font-bold text-emerald-600 tracking-tight">
                    {formatCurrency(result?.totalCredit || 0)}
                  </span>
                </div>
             </div>
          )}

        </div>
      </div>
    </div>
  );
};