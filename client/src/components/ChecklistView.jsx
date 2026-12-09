import React from 'react';
import { motion } from 'framer-motion';

const ChecklistView = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl p-8 text-center">
        <p className="text-slate-600 dark:text-slate-400">No checklist data available</p>
      </div>
    );
  }

  const getStatusColor = (status) => {
    // Workhorse schema uses: 'planned', 'booked', 'pending'
    switch (status) {
      case 'done':
      case 'booked':
        return 'bg-green-500';
      case 'in_progress':
        return 'bg-blue-500';
      case 'planned':
      case 'pending':
        return 'bg-amber-500';
      default:
        return 'bg-slate-500';
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      'done': 'Done',
      'completed': 'Completed',
      'in_progress': 'In Progress',
      'planned': 'Planned',
      'pending': 'Pending',
      'booked': 'Booked'
    };
    return labels[status] || status;
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200';
      case 'high':
        return 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200';
      case 'medium':
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200';
      case 'low':
        return 'bg-slate-100 dark:bg-slate-800/30 text-slate-800 dark:text-slate-200';
      default:
        return 'bg-slate-100 dark:bg-slate-800/30 text-slate-800 dark:text-slate-200';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'critical':
        return '🔴';
      case 'high':
        return '🟠';
      case 'medium':
        return '🟡';
      case 'low':
        return '🟢';
      default:
        return '⚪';
    }
  };

  const getCategoryIcon = (category) => {
    const icons = {
      'logistics': '📦',
      'catering': '🍽️',
      'entertainment': '🎵',
      'decoration': '🎨',
      'staffing': '👥',
      'venue': '🏢',
      'technology': '💻',
      'miscellaneous': '📎'
    };
    return icons[category] || '📋';
  };

  const formatDate = (date) => {
    if (!date) return 'Anytime';
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short'
    });
  };

  const completedCount = data.filter(item => item.status === 'done' || item.status === 'completed' || item.status === 'booked').length;
  const totalCount = data.length;
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  // Group by category
  const categories = {};
  data.forEach(item => {
    const cat = item.category || 'other';
    if (!categories[cat]) categories[cat] = [];
    categories[cat].push(item);
  });

  return (
    <div className="space-y-6">
      {/* Progress Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 1 }}
        className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-indigo-900/20 dark:to-indigo-900/30 border border-blue-200 dark:border-indigo-800 rounded-2xl p-6"
      >
        <h3 className="text-xl font-bold text-indigo-900 dark:text-indigo-200 mb-4 flex items-center">
          <span className="mr-3">✅</span> Task Progress
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-indigo-900/20 rounded-xl p-4"
          >
            <div className="text-3xl font-bold text-indigo-600 dark:text-indigo-400 mb-1">
              {completedCount}
            </div>
            <div className="text-indigo-700 dark:text-indigo-300 text-sm">Completed</div>
          </motion.div>
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.15 }}
            className="bg-white dark:bg-indigo-900/20 rounded-xl p-4"
          >
            <div className="text-3xl font-bold text-slate-600 dark:text-slate-400 mb-1">
              {totalCount - completedCount}
            </div>
            <div className="text-slate-600 dark:text-slate-400 text-sm">Pending</div>
          </motion.div>
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-indigo-900/20 rounded-xl p-4"
          >
            <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">
              {Math.round(progressPercent)}%
            </div>
            <div className="text-green-600 dark:text-green-400 text-sm">Complete</div>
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
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Completion Progress</h3>
          <span className="text-slate-600 dark:text-slate-400 text-sm">{Math.round(progressPercent)}%</span>
        </div>
        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-6 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center"
          >
            {progressPercent > 10 && (
              <span className="text-white text-xs font-medium">
                {Math.round(progressPercent)}%
              </span>
            )}
          </motion.div>
        </div>
      </motion.div>

      {/* Tasks by Category */}
      {Object.entries(categories).map(([category, items], catIndex) => (
        <motion.div
          key={category}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 1 }}
          transition={{ delay: 0.3 + catIndex * 0.1 }}
          className="bg-white dark:bg-slate-700 rounded-2xl border border-slate-200 dark:border-slate-600"
        >
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800">
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center">
              <span className="mr-3">{getCategoryIcon(category)} {category.charAt(0).toUpperCase() + category.slice(1)}</span>
              <span className="text-slate-500 text-sm ml-auto">({items.length} tasks)</span>
            </h3>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-600">
            {items.map((item, itemIndex) => (
              <motion.div
                key={`${category}-${item.id || itemIndex}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + itemIndex * 0.05 }}
                className={`flex items-start p-4 hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors ${
                  item.status === 'completed' ? 'bg-slate-50 dark:bg-slate-600' : ''
                }`}
              >
                <div className="flex-shrink-0 mr-3 mt-0.5">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${getStatusColor(item.status)} text-white`}>
                    {item.status === 'completed' ? '✓' : itemIndex + 1}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className={`font-medium text-slate-900 dark:text-slate-100 mb-1 ${
                        item.status === 'completed' ? 'line-through text-slate-500 dark:text-slate-400' : ''
                      }`}>
                        {item.task}
                      </p>
                      {item.assignee && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                          👤 {item.assignee}
                        </p>
                      )}
                      {item.dueDate && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 mb-1">
                          📅 Due: {formatDate(item.dueDate)}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      {item.priority && (
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(item.priority)}`}>
                          {getPriorityIcon(item.priority)} {item.priority}
                        </span>
                      )}
                      {item.duration && (
                        <span className="text-xs px-2 py-0.5 bg-slate-100 dark:bg-slate-600 text-slate-600 dark:text-slate-300 rounded">
                          ⏱️ {item.duration}
                        </span>
                      )}
                    </div>
                  </div>
                  {item.dependencies && item.dependencies.length > 0 && (
                    <div className="mt-2 ml-6">
                      <p className="text-xs text-slate-400 dark:text-slate-500">
                        🔗 Depends on: {item.dependencies.join(', ')}
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      ))}

      {/* Critical tasks */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 1 }}
        transition={{ delay: 0.4 }}
        className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-6"
      >
        <h3 className="text-xl font-bold text-red-900 dark:text-red-200 mb-4 flex items-center">
          <span className="mr-3">🚨</span> Critical Tasks
        </h3>
        <div className="space-y-3">
          {data.filter(item => item.priority === 'critical' && item.status !== 'completed').map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + index * 0.05 }}
              className="bg-white dark:bg-red-900/30 rounded-lg p-4 border-l-4 border-red-500"
            >
              <p className="font-medium text-red-900 dark:text-red-200">{item.task}</p>
              {item.dueDate && (
                <p className="text-xs text-red-700 dark:text-red-300 mt-1">
                  ⚠️ Due: {formatDate(item.dueDate)}
                </p>
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default ChecklistView;