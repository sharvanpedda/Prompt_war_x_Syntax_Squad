import React from 'react';
import { motion } from 'framer-motion';

const MastermindView = ({ data }) => {
  if (!data || !data.eventStrategy) {
    return (
      <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl p-8 text-center">
        <p className="text-slate-600 dark:text-slate-400">No strategy data available</p>
      </div>
    );
  }

  const { eventStrategy, timelinePhases, budgetAllocation, guestExperienceFlow, risksAndMitigations, handoffInstructions } = data;

  return (
    <div className="space-y-8">
      {/* Event Strategy */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 1 }}
        className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-indigo-900/20 dark:to-indigo-900/30 border border-blue-200 dark:border-indigo-800 rounded-2xl p-6"
      >
        <h3 className="text-xl font-bold text-indigo-900 dark:text-indigo-200 mb-4 flex items-center">
          <span className="mr-3">🎯</span> Event Strategy
        </h3>
        <p className="text-indigo-800 dark:text-indigo-300 leading-relaxed mb-4">
          {eventStrategy.description}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="bg-white/50 dark:bg-indigo-900/20 rounded-lg p-3">
            <p className="text-slate-500 dark:text-slate-400">Theme</p>
            <p className="font-semibold text-indigo-900 dark:text-indigo-100">{eventStrategy.theme?.name}</p>
          </div>
          <div className="bg-white/50 dark:bg-indigo-900/20 rounded-lg p-3">
            <p className="text-slate-500 dark:text-slate-400">Venue Style</p>
            <p className="font-semibold text-indigo-900 dark:text-indigo-100">{eventStrategy.venueStyle}</p>
          </div>
          <div className="bg-white/50 dark:bg-indigo-900/20 rounded-lg p-3">
            <p className="text-slate-500 dark:text-slate-400">Vibe</p>
            <p className="font-semibold text-indigo-900 dark:text-indigo-100">{eventStrategy.theme?.vibe}</p>
          </div>
        </div>
      </motion.div>

      {/* Timeline Phases */}
      {timelinePhases && timelinePhases.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700"
        >
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center">
            <span className="mr-3">📊</span> Timeline Phases
          </h3>
          <div className="space-y-3">
            {timelinePhases.map((phase, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + index * 0.05 }}
                className="flex items-center p-4 bg-white dark:bg-slate-700 rounded-xl border border-slate-200 dark:border-slate-600"
              >
                <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                  {phase.phase}
                </div>
                <div className="ml-4 flex-1">
                  <h4 className="font-semibold text-slate-900 dark:text-slate-100">{phase.name}</h4>
                  <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
                    {phase.period}: {phase.keyDeliverables?.join(', ')}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Budget Allocation Summary */}
      {budgetAllocation && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700"
        >
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center">
            <span className="mr-3">💰</span> Budget Allocation
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            {budgetAllocation.categories && budgetAllocation.categories.slice(0, 3).map((cat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                className="bg-white dark:bg-slate-700 rounded-xl p-4 border border-slate-200 dark:border-slate-600"
              >
                <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mb-1">
                  {cat.percentage}%
                </div>
                <div className="text-slate-600 dark:text-slate-400 text-sm">{cat.category}</div>
                <div className="text-slate-500 dark:text-slate-500 text-xs mt-1">₹{cat.amountINR?.toLocaleString('en-IN')}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Risks & Mitigations */}
      {risksAndMitigations && risksAndMitigations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-6"
        >
          <h3 className="text-xl font-bold text-amber-900 dark:text-amber-200 mb-4 flex items-center">
            <span className="mr-3">⚠️</span> Key Risks & Mitigations
          </h3>
          <div className="space-y-3">
            {risksAndMitigations.slice(0, 3).map((risk, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + index * 0.05 }}
                className="bg-white/50 dark:bg-amber-900/30 rounded-lg p-4"
              >
                <div className="flex items-start">
                  <span className="mr-3 text-lg">{risk.risk.includes('weather') ? '☀️' : risk.risk.includes('staff') ? '👥' : '💸'}</span>
                  <div>
                    <p className="font-medium text-amber-900 dark:text-amber-200">{risk.risk}</p>
                    <p className="text-amber-800 dark:text-amber-300 text-sm mt-1">{risk.mitigation}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default MastermindView;