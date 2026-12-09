import { motion } from 'framer-motion'

export function AgentTimeline({ currentStep }) {
  const steps = ['mastermind', 'workhorse', 'devil']
  const labels = ['Mastermind', 'Workhorse', "Devil's Advocate"]
  const descriptions = [
    'Strategizes the event vision and approach',
    'Builds the detailed plan and logistics',
    'Critiques and stress-tests the plan'
  ]

  return (
    <motion.div
      className="agent-timeline"
      role="status"
      aria-live="polite"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="timeline-track" />
      {steps.map((step, i) => (
        <motion.div
          key={step}
          className={`timeline-step ${step === currentStep ? 'active' : ''} ${steps.indexOf(currentStep) > i ? 'completed' : ''}`}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.08, duration: 0.3 }}
        >
          <div className="step-connector">
            <motion.div
              className="step-pulse"
              animate={{ scale: step === currentStep ? [1, 1.6, 1] : 1 }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            />
            <div className="step-core" />
          </div>
          <div className="step-content">
            <span className="step-label">{labels[i]}</span>
            <span className="step-desc">{descriptions[i]}</span>
          </div>
          <motion.div
            className="step-progress"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: step === currentStep ? 0.5 : steps.indexOf(currentStep) > i ? 1 : 0 }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
          />
        </motion.div>
      ))}
    </motion.div>
  )
}