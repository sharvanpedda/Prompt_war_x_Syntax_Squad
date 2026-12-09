import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../hooks/useTheme';
import ScheduleView from './ScheduleView.jsx';
import BudgetView from './BudgetView.jsx';
import ChecklistView from './ChecklistView.jsx';
import RiskView from './RiskView.jsx';
import MastermindView from './MastermindView.jsx';

const ResultsWorkspace = ({ plan, onNewPlan }) => {
  const [activeTab, setActiveTab] = useState('mastermind');
  const [hasInitialized, setHasInitialized] = useState(false);
  const { isDark, themeTransition } = useTheme();

  // Auto-select first tab on mount
  useEffect(() => {
    if (!hasInitialized) {
      if (plan?.mastermind) setActiveTab('mastermind');
      else if (plan?.workhorse) setActiveTab('schedule');
      else if (plan?.devil) setActiveTab('risk');
      setHasInitialized(true);
    }
  }, [plan, hasInitialized]);

  if (!plan?.success) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 1 }}
        exit={{ opacity: 0, y: -20 }}
        className="w-full max-w-6xl mx-auto"
      >
        <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-900/30 border border-red-200 dark:border-red-800 rounded-2xl p-8 text-center">
          <h3 className="text-xl font-semibold text-red-800 dark:text-red-200 mb-2">
            Plan Generation Failed
          </h3>
          <p className="text-red-700 dark:text-red-300 mb-4">
            {plan?.error || 'Unable to generate event plan. Please try again.'}
          </p>
          <button
            onClick={onNewPlan}
            className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            Back to Start
          </button>
        </div>
      </motion.div>
    );
  }

  // Flatten budget allocation from nested structure to items array for BudgetView
  const budgetItems = plan.workhorse?.budgetAllocation?.flatMap(category =>
    category.items?.map(item => ({
      category: category.category,
      item: item.name,
      estimatedCost: item.cost,
      bookedCost: item.status === 'booked' ? item.cost : null,
      status: item.status === 'booked' ? 'booked' : item.status === 'pending' ? 'pending' : 'planned'
    })) || []
  ) || [];

  const tabs = [
    { id: 'mastermind', name: 'Strategy', icon: '🎯', data: plan.mastermind },
    { id: 'schedule', name: 'Schedule', icon: '📅', data: plan.workhorse?.schedule },
    { id: 'budget', name: 'Budget', icon: '💰', data: budgetItems },
    { id: 'checklist', name: 'Checklist', icon: '✅', data: plan.workhorse?.checklist },
    { id: 'risk', name: 'Risk Review', icon: '⚠️', data: plan.devil },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-full max-w-6xl mx-auto"
      style={{
        '--tab-active': isDark ? '#eab308' : '#ca8a04',
        '--tab-inactive': isDark ? '#9ca3af' : '#6b7280',
      }}
    >
      {/* Header with event context */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="mb-8"
      >
        <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800/40 dark:to-slate-800/50 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            {plan.mastermind?.eventStrategy?.theme?.name || 'Event Plan'}
          </h2>
          <p className="text-slate-600 dark:text-slate-400">
            {plan.input?.eventType} • {plan.input?.date} • ₹{plan.input?.budget?.toLocaleString('en-IN')} • {plan.input?.guestCount} guests
          </p>
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="mb-6"
      >
        <div className="flex space-x-1 bg-slate-100 dark:bg-slate-800 rounded-xl p-1 inline-flex">
          {tabs.map((tab, index) => (
            <motion.button
              key={tab.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 + index * 0.05 }}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                activeTab === tab.id
                  ? 'bg-yellow-400 text-slate-900 shadow-md'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 hover:text-slate-100'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.name}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.98 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          {activeTab === 'mastermind' && <MastermindView data={plan.mastermind} />}
          {activeTab === 'schedule' && <ScheduleView data={plan.workhorse?.schedule} />}
          {activeTab === 'budget' && <BudgetView data={budgetItems} />}
          {activeTab === 'checklist' && <ChecklistView data={plan.workhorse?.checklist} />}
          {activeTab === 'risk' && <RiskView data={plan.devil} />}
        </motion.div>
      </AnimatePresence>

      {/* Timeline indicator */}
      {plan.timeline && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700"
        >
          <div className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            Agent Timeline ({plan.totalTime}ms)
          </div>
          <div className="flex items-center space-x-4">
            {plan.timeline.map((step, index) => (
              <React.Fragment key={index}>
                <div className="flex items-center">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      step.status === 'completed'
                        ? 'bg-green-500'
                        : step.status === 'error'
                        ? 'bg-red-500'
                        : 'bg-blue-500'
                    }`}
                  />
                  <span className="ml-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                    {step.agent}
                  </span>
                </div>
                {index < plan.timeline.length - 1 && (
                  <div className="w-8 h-px bg-slate-300 dark:bg-slate-600" />
                )}
              </React.Fragment>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default ResultsWorkspace;