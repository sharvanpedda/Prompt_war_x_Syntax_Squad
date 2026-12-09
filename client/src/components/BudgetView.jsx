import React from 'react';
import { motion } from 'framer-motion';

const BudgetView = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl p-8 text-center">
        <p className="text-slate-600 dark:text-slate-400">No budget data available</p>
      </div>
    );
  }

  const formatCurrency = (amount) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'booked':
        return 'bg-green-500';
      case 'confirmed':
        return 'bg-green-500';
      case 'pending':
        return 'bg-blue-500';
      case 'planned':
        return 'bg-amber-500';
      default:
        return 'bg-slate-500';
    }
  };

  const getStatusLabel = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const totalBudget = data.reduce((sum, item) => sum + (item.estimatedCost || 0), 0);
  const spent = data.filter(item => item.status === 'booked').reduce((sum, item) => sum + (item.estimatedCost || 0), 0);
  const remaining = totalBudget - spent;
  const percentageSpent = totalBudget > 0 ? (spent / totalBudget) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Budget Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 1 }}
        className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-900/30 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-6"
      >
        <h3 className="text-xl font-bold text-emerald-900 dark:text-emerald-200 mb-4 flex items-center">
          <span className="mr-3">💰</span> Budget Summary
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-emerald-900/20 rounded-xl p-4"
          >
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mb-1">
              {formatCurrency(totalBudget)}
            </div>
            <div className="text-emerald-700 dark:text-emerald-300 text-sm">Total Budget</div>
          </motion.div>
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.15 }}
            className="bg-white dark:bg-emerald-900/20 rounded-xl p-4"
          >
            <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">
              {formatCurrency(spent)}
            </div>
            <div className="text-green-700 dark:text-green-300 text-sm">Booked/Confirmed</div>
          </motion.div>
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-emerald-900/20 rounded-xl p-4"
          >
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 mb-1">
              {formatCurrency(remaining)}
            </div>
            <div className="text-amber-700 dark:text-amber-300 text-sm">Remaining</div>
          </motion.div>
        </div>
      </motion.div>

      {/* Progress bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 1 }}
        transition={{ delay: 0.25 }}
        className="bg-slate-100 dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700"
      >
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Budget Utilization</h3>
          <span className="text-slate-600 dark:text-slate-400 text-sm">{Math.round(percentageSpent)}%</span>
        </div>
        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-6 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percentageSpent}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full flex items-center justify-center"
          >
            {percentageSpent > 10 && (
              <span className="text-white text-xs font-medium">
                {Math.round(percentageSpent)}%
              </span>
            )}
          </motion.div>
        </div>
      </motion.div>

      {/* Budget Items Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 1 }}
        transition={{ delay: 0.3 }}
        className="bg-white dark:bg-slate-700 rounded-2xl border border-slate-200 dark:border-slate-600"
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-600">
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center">
            <span className="mr-3">📋</span> Budget Line Items
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-600">
            <thead className="bg-slate-50 dark:bg-slate-800">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Category</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Item</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Estimated</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Actual</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-600">
              {data.map((item, index) => (
                <motion.tr
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + index * 0.02 }}
                  className="hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors"
                >
                  <td className="px-4 py-3 whitespace-nowrap text-sm">
                    <span className="font-medium text-slate-900 dark:text-slate-100">{item.category}</span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">
                    {item.item}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-slate-600 dark:text-slate-400">
                    {formatCurrency(item.estimatedCost || 0)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-right">
                    {item.bookedCost ? (
                      <span className="text-green-600 dark:text-green-400 font-medium">
                        {formatCurrency(item.bookedCost)}
                      </span>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(item.status)} text-white`}>
                      {getStatusLabel(item.status)}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Savings opportunities */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 1 }}
        transition={{ delay: 0.4 }}
        className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-6"
      >
        <h3 className="text-xl font-bold text-amber-900 dark:text-amber-200 mb-4 flex items-center">
          <span className="mr-3">💡</span> Potential Savings
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white/50 dark:bg-amber-900/30 rounded-lg p-4">
            <p className="text-amber-800 dark:text-amber-200 text-sm mb-2">Vendor Negotiations</p>
            <p className="text-amber-700 dark:text-amber-300">Potential savings from early booking & bulk discounts: ~10-15%</p>
          </div>
          <div className="bg-white/50 dark:bg-amber-900/30 rounded-lg p-4">
            <p className="text-amber-800 dark:text-amber-200 text-sm mb-2">DIY Elements</p>
            <p className="text-amber-700 dark:text-amber-300">Decorations & stationery could be sourced DIY to save ~20%</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default BudgetView;