import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import EventForm from './components/EventForm'
import ResultsWorkspace from './components/ResultsWorkspace'
import { ThemeProvider, useTheme } from './hooks/useTheme'
import { NanotechTransition } from './components/NanotechTransition'

function AppContent() {
  const [eventPlan, setEventPlan] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [currentStep, setCurrentStep] = useState(null)
  const { theme, isDark, toggleTheme, setTheme } = useTheme()

  const handlePlanEvent = useCallback(async (input) => {
    setLoading(true)
    setError(null)
    setEventPlan(null)
    setCurrentStep('mastermind')

    try {
      const response = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error || 'Failed to generate event plan')
      }

      setCurrentStep('workhorse')
      setTimeout(() => setCurrentStep('devil'), 500)
      setTimeout(() => setCurrentStep('complete'), 1000)
      setEventPlan(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
      setTimeout(() => setCurrentStep(null), 1500)
    }
  }, [])

  const handleNewPlan = useCallback(() => {
    setEventPlan(null)
    setError(null)
  }, [])

  return (
    <div className="app" data-theme={theme}>
      <NanotechTransition />
      <header className="header">
        <div className="header-content">
          <div className="brand">
            <span className="brand-icon" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="32" height="32" rx="8" fill="currentColor"/>
                <path d="M8 16L14 22L24 10" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
            <span className="brand-text">AI Event Planner</span>
          </div>
          <div className="header-actions">
            <button
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="5"/>
                  <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {currentStep && (
        <AgentTimeline currentStep={currentStep} />
      )}

      <main className="main">
        <AnimatePresence mode="wait">
          {!eventPlan && !loading ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <EventForm onSubmit={handlePlanEvent} disabled={loading} />
            </motion.div>
          ) : null}

          {eventPlan && (
            <motion-div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <ResultsWorkspace
                plan={eventPlan}
                onNewPlan={handleNewPlan}
              />
            </motion.div>
          )}

          {loading && (
            <motion-div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="loading-overlay"
            >
              <div className="loading-content">
                <div className="loading-spinner" aria-hidden="true" />
                <p>Orchestrating agents...</p>
                <div className="loading-steps">
                  <span className={currentStep === 'mastermind' ? 'active' : ''}>Mastermind</span>
                  <span className={currentStep === 'workhorse' ? 'active' : ''}>Workhorse</span>
                  <span className={currentStep === 'devil' ? 'active' : ''}>Devil's Advocate</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <motion-div
            className="error-toast"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="15" y1="9" x2="9" y2="15"/>
              <line x1="9" y1="9" x2="15" y2="15"/>
            </svg>
            <span>{error}</span>
            <button onClick={() => setError(null)} aria-label="Dismiss error">×</button>
          </motion-div>
        )}
      </main>

      <footer className="footer">
        <p>Built for Prompt War × Syntax Squad — Three-agent AI collaboration</p>
      </footer>
    </div>
  )
}

function AgentTimeline({ currentStep }) {
  const steps = ['mastermind', 'workhorse', 'devil']
  const labels = ['Mastermind', 'Workhorse', "Devil's Advocate"]

  return (
    <div className="agent-timeline" role="status" aria-live="polite">
      {steps.map((step, i) => (
        <motion-div
          key={step}
          className={`timeline-step ${step === currentStep ? 'active' : ''} ${steps.indexOf(currentStep) > i ? 'completed' : ''}`}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
        >
          <div className="step-indicator">
            <span className="step-number">{i + 1}</span>
            <motion-div
              className="step-pulse"
              animate={{ scale: step === currentStep ? [1, 1.5, 1] : 1 }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </div>
          <span className="step-label">{labels[i]}</span>
        </motion-div>
      ))}
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  )
}