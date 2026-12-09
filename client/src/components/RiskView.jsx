import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const RiskView = ({ data }) => {
  if (!data || !data.riskReview || data.riskReview.length === 0) {
    return (
      <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl p-8 text-center">
        <p className="text-slate-600 dark:text-slate-400">No risk review data available</p>
      </div>
    );
  }

  const { riskReview, budgetCritique, timelineCritique, checklistCritique, finalVerdict } = data;

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200';
      case 'high':
        return 'bg-rose-100 dark:bg-rose-900/30 text-rose-800 dark:text-rose-200';
      case 'medium':
        return 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200';
      case 'low':
        return 'bg-slate-100 dark:bg-slate-800/30 text-slate-800 dark:text-slate-200';
      default:
        return 'bg-slate-100 dark:bg-slate-800/30 text-slate-800 dark:text-slate-200';
    }
  };

  const getLikelihoodColor = (likelihood) => {
    switch (likelihood) {
      case 'almost_certain':
        return 'bg-red-500';
      case 'likely':
        return 'bg-rose-500';
      case 'possible':
        return 'bg-amber-500';
      case 'unlikely':
        return 'bg-slate-500';
      case 'rare':
        return 'bg-green-500';
      default:
        return 'bg-slate-500';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'mitigated':
        return 'bg-green-500';
      case 'accepted':
        return 'bg-amber-500';
      case 'escalated':
        return 'bg-red-500';
      case 'identified':
        return 'bg-blue-500';
      default:
        return 'bg-slate-500';
    }
  };

  const getCategoryIcon = (category) => {
    const icons = {
      'budget': '💰',
      'timeline': '📅',
      'vendor': '🏢',
      'guest_experience': '👥',
      'logistics': '📦',
      'compliance': '⚖️',
      'weather': '☀️',
      'technical': '💻'
    };
    return icons[category] || '⚠️';
  };

  const getVerdictColor = (verdict) => {
    switch (verdict) {
      case 'approved':
        return 'bg-green-500';
      case 'conditional':
        return 'bg-amber-500';
      case 'rejected':
        return 'bg-red-500';
      default:
        return 'bg-slate-500';
    }
  };

  const getVerdictLabel = (verdict) => {
    const labels = {
      'approved': 'Approved',
      'conditional': 'Conditional',
      'rejected': 'Rejected'
    };
    return labels[verdict] || verdict;
  };

  const formatCurrency = (amount) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  return (
    <div className="space-y-8">
      {/* Final Verdict */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 1 }}
        className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-900/30 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-6"
      >
        <h3 className="text-xl font-bold text-emerald-900 dark:text-emerald-200 mb-4 flex items-center">
          <span className="mr-3">✅</span> Final Verdict
        </h3>
        <div className="flex items-center mb-4">
          <span className={`px-4 py-2 rounded-full text-white text-lg font-bold ${getVerdictColor(finalVerdict?.overall)}`}>
            {getVerdictLabel(finalVerdict?.overall)}
          </span>
        </div>
        <p className="text-emerald-800 dark:text-emerald-300 leading-relaxed mb-4">
          {finalVerdict?.executiveSummary}
        </p>
        {finalVerdict?.conditions && finalVerdict.conditions.length > 0 && (
          <div className="bg-white/50 dark:bg-emerald-900/30 rounded-lg p-4">
            <h4 className="text-sm font-medium text-emerald-900 dark:text-emerald-200 mb-2">Conditions</h4>
            <ul className="space-y-1">
              {finalVerdict.conditions.map((condition, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                  className="flex items-start"
                >
                  <span className="mr-2 text-emerald-600 dark:text-emerald-400">•</span>
                  <span className="text-emerald-700 dark:text-emerald-300 text-sm">{condition}</span>
                </motion.li>
              ))}
            </ul>
          </div>
        )}
      </motion.div>

      {/* Risk Review */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 1 }}
        transition={{ delay: 0.1 }}
        className="bg-white dark:bg-slate-700 rounded-2xl border border-slate-200 dark:border-slate-600"
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800">
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center">
            <span className="mr-3">⚠️</span> Risk Review ({riskReview?.length || 0} risks)
          </h3>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-600">
          {riskReview?.map((risk, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + index * 0.05 }}
              className="p-6 hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start">
                  <span className="text-2xl mr-3">{getCategoryIcon(risk.category)}</span>
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <h4 className="font-semibold text-slate-900 dark:text-slate-100 mr-3">
                        {risk.risk}
                      </h4>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium text-white ${getSeverityColor(risk.severity)}`}>
                        {risk.severity.toUpperCase()}
                      </span>
                      <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-medium text-white ${getLikelihoodColor(risk.likelihood)}`}>
                        {risk.likelihood.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 text-sm mb-2">
                      <strong>Impact:</strong> {risk.impact}
                    </p>
                    <p className="text-slate-700 dark:text-slate-300 text-sm mb-2">
                      <strong>Mitigation:</strong> {risk.mitigation}
                    </p>
                    {risk.contingencyPlan && (
                      <p className="text-slate-600 dark:text-slate-400 text-sm">
                        <strong>Contingency:</strong> {risk.contingencyPlan}
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium text-white ${getStatusColor(risk.status)}`}>
                    {risk.status}
                  </span>
                  {risk.owner && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      👤 {risk.owner}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Budget Critique */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 1 }}
        transition={{ delay: 0.2 }}
        className="space-y-4"
      >
        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center">
          <span className="mr-3">💰</span> Budget Critique
        </h3>

        {/* Overruns Section */}
        <div className="bg-red-50 dark:bg-red-900/20 rounded-2xl p-6 border border-red-200 dark:border-red-800">
          <h4 className="text-lg font-semibold text-red-900 dark:text-red-200 mb-3 flex items-center">
            <span className="mr-2">📉</span> Potential Overruns
          </h4>
          {budgetCritique?.overruns && budgetCritique.overruns.length > 0 ? (
            <ul className="space-y-2">
              {budgetCritique.overruns.map((overrun, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                  className="bg-white dark:bg-red-900/30 rounded-lg p-4"
                >
                  <div className="flex items-center">
                    <span className="mr-3">📊</span>
                    <div>
                      <p className="font-medium text-red-900 dark:text-red-200">
                        {overrun.category} - {formatCurrency(overrun.riskAmount)}
                      </p>
                      <p className="text-red-700 dark:text-red-300 text-sm">{overrun.reason}</p>
                    </div>
                  </div>
                </motion.li>
              ))}
            </ul>
          ) : (
            <p className="text-red-700 dark:text-red-300 text-sm">No overruns identified</p>
          )}
        </div>

        {/* Savings Opportunities */}
        <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl p-6 border border-emerald-200 dark:border-emerald-800">
          <h4 className="text-lg font-semibold text-emerald-900 dark:text-emerald-200 mb-3 flex items-center">
            <span className="mr-2">💡</span> Savings Opportunities
          </h4>
          {budgetCritique?.savingsOpportunities && budgetCritique.savingsOpportunities.length > 0 ? (
            <ul className="space-y-2">
              {budgetCritique.savingsOpportunities.map((saving, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                  className="bg-white dark:bg-emerald-900/30 rounded-lg p-4"
                >
                  <div className="flex items-center">
                    <span className="mr-3">💰</span>
                    <div>
                      <p className="font-medium text-emerald-900 dark:text-emerald-200">
                        {saving.category} - Save {formatCurrency(saving.potentialSaving)}
                      </p>
                      <p className="text-emerald-700 dark:text-emerald-300 text-sm">{saving.approach}</p>
                    </div>
                  </div>
                </motion.li>
              ))}
            </ul>
          ) : (
            <p className="text-emerald-700 dark:text-emerald-300 text-sm">No savings opportunities identified</p>
          )}
        </div>

        {/* Budget Verdict */}
        <div className="bg-white dark:bg-slate-700 rounded-2xl p-4 border border-slate-200 dark:border-slate-600">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-400 text-sm">Budget Verdict:</span>
            <span className={`px-3 py-1 rounded-full text-xs font-medium text-white ${getVerdictColor(budgetCritique?.verdict)}`}>
              {getVerdictLabel(budgetCritique?.verdict)}
            </span>
          </div>
          {budgetCritique?.summary && (
            <p className="mt-2 text-slate-500 dark:text-slate-400 text-sm">{budgetCritique.summary}</p>
          )}
        </div>
      </motion.div>

      {/* Timeline Critique */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 1 }}
        transition={{ delay: 0.3 }}
        className="space-y-4"
      >
        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center">
          <span className="mr-3">📅</span> Timeline Critique
        </h3>

        {/* Conflicts */}
        <div className="bg-amber-50 dark:bg-amber-900/20 rounded-2xl p-6 border border-amber-200 dark:border-amber-800">
          <h4 className="text-lg font-semibold text-amber-900 dark:text-amber-200 mb-3 flex items-center">
            <span className="mr-2">⚠️</span> Potential Conflicts
          </h4>
          {timelineCritique?.conflicts && timelineCritique.conflicts.length > 0 ? (
            <ul className="space-y-2">
              {timelineCritique.conflicts.map((conflict, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                  className="bg-white dark:bg-amber-900/30 rounded-lg p-4"
                >
                  <p className="font-medium text-amber-900 dark:text-amber-200 mb-1">{conflict.activity}</p>
                  <p className="text-amber-800 dark:text-amber-300 text-sm">{conflict.issue}</p>
                  <p className="text-amber-700 dark:text-amber-400 text-xs mt-1">
                    <strong>Suggestion:</strong> {conflict.suggestion}
                  </p>
                </motion.li>
              ))}
            </ul>
          ) : (
            <p className="text-amber-700 dark:text-amber-300 text-sm">No timeline conflicts identified</p>
          )}
        </div>

        {/* Buffers */}
        <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
          <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-3 flex items-center">
            <span className="mr-2">🛡️</span> Recommended Buffers
          </h4>
          {timelineCritique?.buffers && timelineCritique.buffers.length > 0 ? (
            <ul className="space-y-2">
              {timelineCritique.buffers.map((buffer, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                  className="bg-white dark:bg-slate-700 rounded-lg p-4"
                >
                  <p className="font-medium text-slate-900 dark:text-slate-100 mb-1">
                    {buffer.phase}: {buffer.recommendedBuffer}
                  </p>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">{buffer.reason}</p>
                </motion.li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-600 dark:text-slate-400 text-sm">No recommended buffers</p>
          )}
        </div>

        {/* Timeline Verdict */}
        <div className="bg-white dark:bg-slate-700 rounded-2xl p-4 border border-slate-200 dark:border-slate-600">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-400 text-sm">Timeline Verdict:</span>
            <span className={`px-3 py-1 rounded-full text-xs font-medium text-white ${getVerdictColor(timelineCritique?.verdict)}`}>
              {getVerdictLabel(timelineCritique?.verdict)}
            </span>
          </div>
          {timelineCritique?.summary && (
            <p className="mt-2 text-slate-500 dark:text-slate-400 text-sm">{timelineCritique.summary}</p>
          )}
        </div>
      </motion.div>

      {/* Checklist Critique */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 1 }}
        transition={{ delay: 0.4 }}
        className="space-y-4"
      >
        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center">
          <span className="mr-3">✅</span> Checklist Critique
        </h3>

        {/* Missing Critical Tasks */}
        <div className="bg-rose-50 dark:bg-rose-900/20 rounded-2xl p-6 border border-rose-200 dark:border-rose-800">
          <h4 className="text-lg font-semibold text-rose-900 dark:text-rose-200 mb-3 flex items-center">
            <span className="mr-2">⚠️</span> Missing Critical Tasks
          </h4>
          {checklistCritique?.missingCriticalTasks && checklistCritique.missingCriticalTasks.length > 0 ? (
            <ul className="space-y-2">
              {checklistCritique.missingCriticalTasks.map((task, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                  className="bg-white dark:bg-rose-900/30 rounded-lg p-4"
                >
                  <p className="font-medium text-rose-900 dark:text-rose-200 mb-1">{task.task}</p>
                  <p className="text-rose-700 dark:text-rose-300 text-sm">{task.reason}</p>
                </motion.li>
              ))}
            </ul>
          ) : (
            <p className="text-rose-700 dark:text-rose-300 text-sm">No missing critical tasks identified</p>
          )}
        </div>

        {/* Priority Adjustments */}
        <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
          <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-3 flex items-center">
            <span className="mr-2">⭐</span> Priority Adjustments
          </h4>
          {checklistCritique?.priorityAdjustments && checklistCritique.priorityAdjustments.length > 0 ? (
            <ul className="space-y-2">
              {checklistCritique.priorityAdjustments.map((adjustment, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                  className="bg-white dark:bg-slate-700 rounded-lg p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-900 dark:text-slate-100">Task {adjustment.taskId}</span>
                    <span className="text-slate-600 dark:text-slate-400 text-sm">
                      {adjustment.currentPriority} → {adjustment.suggestedPriority}
                    </span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">{adjustment.reason}</p>
                </motion.li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-600 dark:text-slate-400 text-sm">No priority adjustments needed</p>
          )}
        </div>

        {/* Checklist Verdict */}
        <div className="bg-white dark:bg-slate-700 rounded-2xl p-4 border border-slate-200 dark:border-slate-600">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-400 text-sm">Checklist Verdict:</span>
            <span className={`px-3 py-1 rounded-full text-xs font-medium text-white ${getVerdictColor(checklistCritique?.verdict)}`}>
              {getVerdictLabel(checklistCritique?.verdict)}
            </span>
          </div>
          {checklistCritique?.summary && (
            <p className="mt-2 text-slate-500 dark:text-slate-400 text-sm">{checklistCritique.summary}</p>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default RiskView;