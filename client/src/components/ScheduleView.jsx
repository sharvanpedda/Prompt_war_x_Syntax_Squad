import React from 'react';
import { motion } from 'framer-motion';

const ScheduleView = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl p-8 text-center">
        <p className="text-slate-600 dark:text-slate-400">No schedule data available</p>
      </div>
    );
  }

  const formatTime = (time) => {
    return time;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-500';
      case 'tentative':
        return 'bg-amber-500';
      case 'pending':
        return 'bg-blue-500';
      default:
        return 'bg-slate-500';
    }
  };

  const getStatusLabel = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <div className="space-y-6">
      {/* Schedule Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 1 }}
        className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800/40 dark:to-slate-800/50 rounded-2xl p-6 border border-slate-200 dark:border-slate-700"
      >
        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center">
          <span className="mr-3">📅</span> Hour-by-Hour Schedule
        </h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
            <thead className="bg-white dark:bg-slate-700">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Time</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Activity</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Location</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Notes</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-slate-700 divide-y divide-slate-200 dark:divide-slate-600">
              {data.map((item, index) => (
                <motion.tr
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + index * 0.02 }}
                  className="hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors"
                >
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-slate-100">
                    {formatTime(item.time)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">
                    {item.activity}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                    {item.location || '-'}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-500 dark:text-slate-500">
                    {item.notes || '-'}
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

      {/* Timeline visualization */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 1 }}
        transition={{ delay: 0.2 }}
        className="bg-slate-100 dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700"
      >
        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center">
          <span className="mr-3">⏱️</span> Schedule Visualization
        </h3>
        <div className="flex items-end space-x-2 h-40">
          {data.map((item, index) => {
            const height = 40 + Math.random() * 60;
            return (
              <motion.div
                key={index}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ delay: 0.1 + index * 0.03, duration: 0.5 }}
                className={`w-6 rounded-t cursor-pointer ${getStatusColor(item.status)}`}
                style={{ height }}
                title={`${item.time}: ${item.activity} (${getStatusLabel(item.status)})`}
              />
            );
          })}
        </div>
        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mt-2">
          <span>Morning</span>
          <span>Afternoon</span>
          <span>Evening</span>
        </div>
      </motion.div>

      {/* Key moments */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 1 }}
        transition={{ delay: 0.3 }}
        className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700"
      >
        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center">
          <span className="mr-3">⭐</span> Key Moments
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.slice(0, 3).map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 + index * 0.1 }}
              className="bg-white dark:bg-slate-700 rounded-xl p-4 border border-slate-200 dark:border-slate-600"
            >
              <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">{item.time}</div>
              <div className="font-medium text-slate-900 dark:text-slate-100 mb-2">{item.activity}</div>
              <div className="text-xs text-slate-600 dark:text-slate-400">{item.location}</div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default ScheduleView;