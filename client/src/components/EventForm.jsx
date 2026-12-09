import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Calendar, DollarSign, Users, Sparkles, ArrowRight } from 'lucide-react'

const EVENT_TYPES = [
  { value: 'wedding', label: 'Wedding', icon: '💍' },
  { value: 'corporate', label: 'Corporate Event', icon: '🏢' },
  { value: 'birthday', label: 'Birthday Party', icon: '🎂' },
  { value: 'conference', label: 'Conference', icon: '🎤' },
  { value: 'workshop', label: 'Workshop', icon: '🛠️' },
  { value: 'networking', label: 'Networking Event', icon: '🤝' },
  { value: 'product-launch', label: 'Product Launch', icon: '🚀' },
  { value: 'gala', label: 'Gala Dinner', icon: '🥂' },
  { value: 'festival', label: 'Festival', icon: '🎪' },
  { value: 'other', label: 'Other', icon: '✨' },
]

export default function EventForm({ onSubmit, disabled }) {
  const [formData, setFormData] = useState({
    eventType: '',
    date: '',
    budget: '',
    guestCount: '',
  })
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [focusedField, setFocusedField] = useState(null)
  const formRef = useRef(null)
  const inputRefs = useRef({})

  useEffect(() => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const minDate = tomorrow.toISOString().split('T')[0]
    if (inputRefs.current.date) {
      inputRefs.current.date.min = minDate
    }
  }, [])

  const validateField = (name, value) => {
    switch (name) {
      case 'eventType':
        return value ? '' : 'Please select an event type'
      case 'date':
        if (!value) return 'Please select a date'
        const selected = new Date(value)
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        if (selected < today) return 'Date must be in the future'
        return ''
      case 'budget':
        if (!value) return 'Please enter a budget'
        const budgetNum = Number(value)
        if (isNaN(budgetNum) || budgetNum <= 0) return 'Budget must be a positive number'
        if (budgetNum < 1000) return 'Minimum budget is ₹1,000'
        return ''
      case 'guestCount':
        if (!value) return 'Please enter guest count'
        const guestNum = Number(value)
        if (isNaN(guestNum) || guestNum <= 0) return 'Guest count must be positive'
        if (guestNum > 10000) return 'Maximum 10,000 guests'
        return ''
      default:
        return ''
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    const error = validateField(name, value)
    setErrors(prev => ({ ...prev, [name]: error }))
  }

  const handleBlur = (e) => {
    const { name, value } = e.target
    setTouched(prev => ({ ...prev, [name]: true }))
    const error = validateField(name, value)
    setErrors(prev => ({ ...prev, [name]: error }))
  }

  const handleFocus = (e) => {
    setFocusedField(e.target.name)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const newErrors = {}
    let hasErrors = false
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key])
      if (error) {
        newErrors[key] = error
        hasErrors = true
      }
    })
    setErrors(newErrors)
    setTouched({ eventType: true, date: true, budget: true, guestCount: true })
    if (!hasErrors) {
      onSubmit(formData)
    }
  }

  const formatBudget = (value) => {
    const num = value.replace(/[^0-9]/g, '')
    if (!num) return ''
    return Number(num).toLocaleString('en-IN')
  }

  const handleBudgetChange = (e) => {
    const formatted = formatBudget(e.target.value)
    setFormData(prev => ({ ...prev, budget: formatted }))
    const error = validateField('budget', formatted.replace(/,/g, ''))
    setErrors(prev => ({ ...prev, budget: error }))
  }

  const handleGuestChange = (e) => {
    const value = e.target.value.replace(/[^0-9]/g, '')
    setFormData(prev => ({ ...prev, guestCount: value }))
    const error = validateField('guestCount', value)
    setErrors(prev => ({ ...prev, guestCount: error }))
  }

  return (
    <motion.form
      ref={formRef}
      onSubmit={handleSubmit}
      className="event-form"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <div className="form-header">
        <motion.div
          className="form-icon"
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 200, damping: 20 }}
        >
          <Sparkles size={32} />
        </motion.div>
        <h1 className="form-title">Plan Your Event</h1>
        <p className="form-subtitle">Three AI agents will craft a complete plan in seconds</p>
      </div>

      <div className="form-grid">
        <div className="form-field event-type-field">
          <label htmlFor="eventType" className="field-label">
            <span className="label-icon">🎯</span>
            Event Type
          </label>
          <div className="select-wrapper" data-focused={focusedField === 'eventType'}>
            <select
              id="eventType"
              name="eventType"
              value={formData.eventType}
              onChange={handleChange}
              onBlur={handleBlur}
              onFocus={handleFocus}
              disabled={disabled}
              className="select-input"
              aria-invalid={!!errors.eventType}
              aria-describedby={errors.eventType ? 'eventType-error' : undefined}
            >
              <option value="" disabled>Select event type</option>
              {EVENT_TYPES.map(({ value, label, icon }) => (
                <option key={value} value={value}>
                  {icon} {label}
                </option>
              ))}
            </select>
            <span className="select-arrow" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </span>
          </div>
          {errors.eventType && touched.eventType && (
            <motion.span
              id="eventType-error"
              className="field-error"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {errors.eventType}
            </motion.span>
          )}
        </div>

        <div className="form-field date-field">
          <label htmlFor="date" className="field-label">
            <Calendar className="label-icon" size={18} />
            Event Date
          </label>
          <div className="input-wrapper" data-focused={focusedField === 'date'}>
            <input
              ref={el => inputRefs.current.date = el}
              id="date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              onBlur={handleBlur}
              onFocus={handleFocus}
              disabled={disabled}
              className="form-input"
              aria-invalid={!!errors.date}
              aria-describedby={errors.date ? 'date-error' : undefined}
            />
          </div>
          {errors.date && touched.date && (
            <motion.span
              id="date-error"
              className="field-error"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {errors.date}
            </motion.span>
          )}
        </div>

        <div className="form-field budget-field">
          <label htmlFor="budget" className="field-label">
            <DollarSign className="label-icon" size={18} />
            Budget (₹)
          </label>
          <div className="input-wrapper" data-focused={focusedField === 'budget'}>
            <span className="currency-prefix" aria-hidden="true">₹</span>
            <input
              ref={el => inputRefs.current.budget = el}
              id="budget"
              name="budget"
              type="text"
              inputMode="numeric"
              value={formData.budget}
              onChange={handleBudgetChange}
              onBlur={handleBlur}
              onFocus={handleFocus}
              disabled={disabled}
              placeholder="50,000"
              className="form-input budget-input"
              aria-invalid={!!errors.budget}
              aria-describedby={errors.budget ? 'budget-error' : undefined}
            />
          </div>
          {errors.budget && touched.budget && (
            <motion.span
              id="budget-error"
              className="field-error"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {errors.budget}
            </motion.span>
          )}
        </div>

        <div className="form-field guests-field">
          <label htmlFor="guestCount" className="field-label">
            <Users className="label-icon" size={18} />
            Guest Count
          </label>
          <div className="input-wrapper" data-focused={focusedField === 'guestCount'}>
            <input
              ref={el => inputRefs.current.guestCount = el}
              id="guestCount"
              name="guestCount"
              type="text"
              inputMode="numeric"
              value={formData.guestCount}
              onChange={handleGuestChange}
              onBlur={handleBlur}
              onFocus={handleFocus}
              disabled={disabled}
              placeholder="100"
              className="form-input"
              aria-invalid={!!errors.guestCount}
              aria-describedby={errors.guestCount ? 'guestCount-error' : undefined}
            />
          </div>
          {errors.guestCount && touched.guestCount && (
            <motion.span
              id="guestCount-error"
              className="field-error"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {errors.guestCount}
            </motion.span>
          )}
        </div>
      </div>

      <motion.button
        type="submit"
        disabled={disabled}
        className="submit-btn"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <span className="btn-content">
          {disabled ? (
            <>
              <span className="btn-spinner" aria-hidden="true" />
              <span>Orchestrating Agents...</span>
            </>
          ) : (
            <>
              <Sparkles size={20} aria-hidden="true" />
              <span>Generate Plan</span>
              <ArrowRight size={20} aria-hidden="true" />
            </>
          )}
        </span>
      </motion.button>

      <motion.p
        className="form-hint"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <span className="hint-icon" aria-hidden="true">✨</span>
        Mastermind strategizes → Workhorse executes → Devil's Advocate critiques
      </motion.p>
    </motion.form>
  )
}