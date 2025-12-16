import React, { useState } from 'react';
import { TaxCalculator } from './components/TaxCalculator';
import { CalculationType } from './types';

function App() {
  const [activeTab, setActiveTab] = useState<CalculationType>(CalculationType.INSUMO);

  const tabs = [
    { id: CalculationType.INSUMO, label: 'Insumos' },
    { id: CalculationType.SEBO, label: 'Sebo' },
    { id: CalculationType.OLEO, label: 'Óleo' },
  ];

  return (
    <div className="min-h-screen bg-stone-50 text-gray-800 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        
        {/* Minimal Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-semibold text-emerald-900 tracking-tight">
            Calculadora Tributária
          </h1>
          <p className="text-emerald-600/70 text-sm mt-1 font-medium uppercase tracking-widest">
            PIS / COFINS
          </p>
        </div>

        {/* Clean Tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-white p-1.5 rounded-full shadow-sm border border-emerald-100 inline-flex">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                    isActive
                      ? 'bg-emerald-500 text-white shadow-md'
                      : 'text-gray-500 hover:text-emerald-600 hover:bg-emerald-50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-3xl shadow-xl shadow-emerald-900/5 border border-emerald-100 overflow-hidden">
          <TaxCalculator type={activeTab} />
        </div>

        <div className="mt-8 text-center text-xs text-emerald-800/40 font-medium">
           Ferramenta de cálculo simples e direto.
        </div>
      </div>
    </div>
  );
}

export default App;