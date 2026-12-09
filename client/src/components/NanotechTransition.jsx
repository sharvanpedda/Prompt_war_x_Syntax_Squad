import { useState, useEffect, useRef, animate } from 'react'
import { canvasContext } from '@utils/canvas'

// NanotechTransition: Full-screen canvas with particle field
// Iron Man nanotechnology-inspired theme transformation:
// - Particles assemble/disassemble during light/dark theme changes
// - Metallic segments form geometric patterns
// - Spring physics with configurable damping
// - Color palette transitions between themes
// - Staggered assembly for cinematic effect

const Particle = ({ x, y, vx, vy, radius, color, life, maxLife, isMetallic, type }) => {
  const [state, setState] = useState({
    x, y, vx, vy, radius, color, life, maxLife, isMetallic, type,
    targetX: x,
    targetY: y,
    assembled: isMetallic ? false : true,
    assemblyProgress: 0
  })

  // Determine target position based on particle type and theme
  const getTargetPosition = (p, theme) => {
    const isLight = theme === 'light'
    const baseX = 400
    const baseY = 300

    if (p.type === 'orbit') {
      // Orbit around center in figure-8 pattern
      const t = (p.life / p.maxLife) * Math.PI * 2
      const orbitRadius = 150 + p.assemblyProgress * 100
      return {
        x: baseX + Math.sin(t * 2) * orbitRadius,
        y: baseY + Math.sin(t) * orbitRadius * 0.5
      }
    } else if (p.type === 'grid') {
      // Grid-based positioning
      const gridSize = 50
      const gridX = ((p.id % 20) - 9.5) * gridSize
      const gridY = (Math.floor(p.id / 20) - 4.5) * gridSize
      return {
        x: baseX + gridX,
        y: baseY + gridY
      }
    } else if (p.type === 'burst') {
      // Radial burst from center
      const angle = p.assemblyProgress * Math.PI * 2
      const burstRadius = 100 + p.assemblyProgress * 200
      return {
        x: baseX + Math.cos(angle) * burstRadius,
        y: baseY + Math.sin(angle) * burstRadius
      }
    }

    // Default: stay at current position
    return { x: p.x, y: p.y }
  }

  // Update particle physics with spring dynamics
  useEffect(() => {
    let animationFrame
    let isMounted = true

    const update = () => {
      // Apply friction and spring forces
      const friction = 0.98
      const gravity = 0.001
      const spring = 0.05

      // Spring force toward target position
      const dx = state.targetX - state.x
      const dy = state.targetY - state.y
      state.vx += dx * spring
      state.vy += dy * spring

      // Apply friction and gravity
      state.vx *= friction
      state.vy *= friction
      state.vy += gravity

      // Update position with velocity damping
      state.x += state.vx * 0.5
      state.y += state.vy * 0.5

      // Boundary wrapping with teleport effect
      if (state.x < -50) state.x = 850
      if (state.x > 850) state.x = -50
      if (state.y < -50) state.y = 650
      if (state.y > 650) state.y = -50

      // Age decay - slower for assembled particles
      const decayRate = state.assembled ? 0.95 : 1
      state.life -= decayRate

      // Update assembly progress for metallic particles
      if (state.isMetallic && !state.assembled) {
        state.assemblyProgress += 0.02
        if (state.assemblyProgress >= 1) {
          state.assembled = true
          state.vx = 0
          state.vy = 0
        }
      }

      setState(prev => ({ ...prev, ...state }))

      if (state.life > 0) {
        animationFrame = requestAnimationFrame(update)
      } else {
        cancelAnimationFrame(animationFrame)
      }
    }

    animationFrame = requestAnimationFrame(update)

    return () => {
      isMounted = false
      cancelAnimationFrame(animationFrame)
    }
  }, [state.targetX, state.targetY, state.vx, state.vy, state.life, state.assemblyProgress, state.assembled])

  // Render particle based on type and state
  const renderParticle = () => {
    const t = state.life / state.maxLife
    const a = t * 0.8

    ctx.beginPath()

    if (state.type === 'orbit') {
      // Draw orbiting particle as small circle
      ctx.arc(state.x, state.y, state.radius * (state.assembled ? 1 : 0.5), 0, Math.PI * 2)
    } else if (state.type === 'grid') {
      // Draw grid particle as hexagon when assembled
      if (state.assembled) {
        ctx.save()
        ctx.translate(state.x, state.y)
        ctx.rotate(Math.PI / 6)
        ctx.beginPath()
        ctx.moveTo(0, -state.radius)
        for (let i = 0; i < 6; i++) {
          ctx.rotate(Math.PI / 3)
          ctx.lineTo(0, -state.radius)
        }
        ctx.closePath()
        ctx.restore()
      } else {
        // Draw as diamond when disassembling
        ctx.moveTo(state.x, state.y - state.radius)
        ctx.lineTo(state.x + state.radius, state.y)
        ctx.lineTo(state.x, state.y + state.radius)
        ctx.lineTo(state.x - state.radius, state.y)
        ctx.closePath()
      }
    } else if (state.type === 'burst') {
      // Draw burst particle as expanding ring
      const ringRadius = state.radius * (0.5 + state.assemblyProgress * 1.5)
      ctx.arc(state.x, state.y, ringRadius, 0, Math.PI * 2)
    } else {
      // Default: draw circle
      ctx.arc(state.x, state.y, state.radius * (state.assembled ? 1 : 0.7), 0, Math.PI * 2)
    }

    // Color interpolation based on theme and assembly state
    let renderColor
    if (state.isMetallic) {
      // Metallic color with chrome effect - brighter when assembled
      const baseColor = state.theme === 'light'
        ? 'hsl(234, 74%, 112%)'
        : 'hsl(245, 158%, 166%)'
      const contrast = state.assembled ? 1.3 : 0.7
      renderColor = `hsla(${baseColor.split('(')[1].split(')')[0].split(',')[0]}, ${parseInt(baseColor.split(',')[1]) * contrast}%, ${parseInt(baseColor.split(',')[2].split('%')[0]) * contrast}%, ${a})`
    } else {
      renderColor = state.color
    }

    ctx.fillStyle = renderColor
    ctx.globalAlpha = a
    ctx.fill()
    ctx.globalAlpha = 1

// Emit subtle glow for metallic particles when fully assembled
    if (state.isMetallic && state.assembled) {
      const glowGradient = ctx.createRadialGradient(state.x, state.y, 0, state.x, state.y, state.radius * 2)
      const baseColor = state.theme === 'light' ? 'hsl(234, 74%, 112)' : 'hsl(245, 158%, 166)'
      glowGradient.addColorStop(0, `rgba(255, 255, 255, 0.3)`)
      glowGradient.addColorStop(0.5, renderColor)
      glowGradient.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glowGradient
      ctx.fill()
    }
  }

  return null // rendered via canvas ref
}

// Theme transition state machine
const ThemeState = {
  IDLE: 'idle',
  ASSEMBLING: 'assembling',
  DISASSEMBLING: 'disassembling',
  TRANSITIONING: 'transitioning'
}

export const NanotechTransition = () => {
  const [theme, setTheme] = useState('light')
  const [transitionState, setTransitionState] = useState('idle')
  const canvasRef = useRef(null)
  const particlesRef = useRef([])
  const themeChangeTimeoutRef = useRef(null)
  const assemblyTimeoutRef = useRef(null)

  // Color palette for light and dark themes
  const lightPalette = [
    'hsl(234, 74%, 112%)', // primary blue
    'hsl(290, 80%, 70%)',  // accent purple
    'hsl(50, 90%, 85%)'    // warm accent
  ]
  const darkPalette = [
    'hsl(245, 158%, 166%)', // primary blue-light
    'hsl(280, 65%, 65%)',   // accent purple-dark
    'hsl(45, 95%, 80%)'     // warm accent
  ]

  // Initialize canvas and particle field
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    const resizeCanvas = () => {
      canvas.width = window.innerWidth >= 800 ? 800 : window.innerWidth
      canvas.height = window.innerHeight >= 600 ? 600 : window.innerHeight
    }
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    // Create particle field with mixed types for richer visual
    const particles = []
    const particleCount = 150
    const types = ['orbit', 'grid', 'burst', 'default']

    for (let i = 0; i < particleCount; i++) {
      const type = types[Math.floor(Math.random() * types.length)]
      const angle = (i / particleCount) * Math.PI * 2
      const distance = 150 + Math.random() * 150
      const x = 400 + Math.cos(angle) * distance
      const y = 300 + Math.sin(angle) * distance

      // Metallic particles have higher assembly priority
      const isMetallic = Math.random() > 0.5
      const metallicChance = isMetallic ? 0.7 : 0.3

      particles.push({
        id: i,
        x,
        y: y + 50,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        radius: isMetallic ? 3 + Math.random() * 2 : 2 + Math.random() * 2,
        color: theme === 'light' ? lightPalette[i % 3] : darkPalette[i % 3],
        life: 200 + Math.random() * 100,
        maxLife: 200 + Math.random() * 100,
        isMetallic,
        type: type,
        startX: x,
        startY: y,
        targetX: x,
        targetY: y,
        assembled: isMetallic ? false : true,
        assemblyProgress: 0,
        theme
      })
    }

    particlesRef.current = particles

    // Animation loop with requestAnimationFrame
    let animationFrame
    let isMounted = true

    const update = () => {
      if (!isMounted) return

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      particles.forEach(p => {
        // Update target position based on current theme
        p.targetX = 400
        p.targetY = 300

        // For metallic particles, animate assembly/disassembly
        if (p.isMetallic) {
          // Check if we should transition based on theme state
          if (transitionState === 'assembling') {
            // Move toward assembled state
            p.assemblyProgress += 0.03
            if (p.assemblyProgress >= 1) {
              p.assemblyProgress = 1
              p.assembled = true
              setTransitionState('idle')
            }
          } else if (transitionState === 'disassembling') {
            // Move toward disassembled state
            p.assemblyProgress -= 0.03
            if (p.assemblyProgress <= 0) {
              p.assemblyProgress = 0
              p.assembled = false
              setTransitionState('idle')
            }
          }
        }

        // Update physics
        const friction = 0.98
        const gravity = 0.002
        const spring = 0.08

        // Spring force toward target
        const dx = p.targetX - p.x
        const dy = p.targetY - p.y
        p.vx += dx * spring
        p.vy += dy * spring

        // Apply friction and gravity
        p.vx *= friction
        p.vy *= friction
        p.vy += gravity

        // Update position
        p.x += p.vx * 0.8
        p.y += p.vy * 0.8

        // Gentle boundary wrapping
        if (p.x < 0) p.x = canvas.width
        if (p.x > canvas.width) p.x = 0
        if (p.y < 0) p.y = canvas.height
        if (p.y > canvas.height) p.y = 0

        // Age decay
        p.life -= 0.95

        // Set theme on particle for color rendering
        p.theme = theme

        // Render the particle
        renderParticleCtx(ctx, p)
      })

      // Connect nearby particles with subtle lines
      particles.forEach((p1, i) => {
        particles.forEach((p2, j) => {
          if (j > i) {
            const dx = p1.x - p2.x
            const dy = p1.y - p2.y
            const distance = Math.sqrt(dx * dx + dy * dy)

            if (distance < 200) {
              ctx.beginPath()
              ctx.moveTo(p1.x, p1.y)
              ctx.lineTo(p2.x, p2.y)
              const opacity = 0.05 * (1 - distance / 200)
              ctx.strokeStyle = `hsla(234, 74%, 112%, ${opacity})`
              ctx.lineWidth = 0.5
              ctx.stroke()
            }
          }
        })
      })

      animationFrame = requestAnimationFrame(update)
    }

    animationFrame = requestAnimationFrame(update)

    return () => {
      isMounted = false
      cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', resizeCanvas)
    }
  }, [theme, transitionState])

  // Render particle context - extracted for clarity
  const renderParticleCtx = (ctx, p) => {
    ctx.beginPath()

    // Determine render type based on particle type
    if (p.type === 'orbit') {
      // Orbiting particle - small circle
      const radius = p.radius * (p.assembled ? 1 : 0.5)
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2)
    } else if (p.type === 'grid') {
      // Grid particle - hexagon when assembled, diamond when not
      if (p.assembled) {
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(Math.PI / 6)
        ctx.beginPath()
        ctx.moveTo(0, -p.radius)
        for (let i = 0; i < 6; i++) {
          ctx.rotate(Math.PI / 3)
          ctx.lineTo(0, -p.radius)
        }
        ctx.closePath()
        ctx.restore()
      } else {
        // Diamond shape when disassembling
        ctx.moveTo(p.x, p.y - p.radius)
        ctx.lineTo(p.x + p.radius, p.y)
        ctx.lineTo(p.x, p.y + p.radius)
        ctx.lineTo(p.x - p.radius, p.y)
        ctx.closePath()
      }
    } else if (p.type === 'burst') {
      // Burst particle - expanding ring
      const ringRadius = p.radius * (0.5 + p.assemblyProgress * 2)
      ctx.arc(p.x, p.y, ringRadius, 0, Math.PI * 2)
    } else {
      // Default particle - circle
      const radius = p.radius * (p.assembled ? 1 : 0.7)
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2)
    }

    // Color rendering with metallic effect
    let renderColor
    if (p.isMetallic) {
      // Metallic chrome effect - changes with assembly progress
      const baseHue = p.theme === 'light' ? 234 : 245
      const saturation = p.theme === 'light' ? 74 : 158
      const lightness = p.theme === 'light' ? 112 : 166

      // Interpolate lightness based on assembly progress
      const interpolatedLightness = lightness + (p.assemblyProgress * 20)
      const contrast = p.assemblyProgress > 0.5 ? 1.2 : 0.8
      const finalLightness = Math.min(99, Math.max(10, interpolatedLightness * contrast))

      renderColor = `hsla(${baseHue}, ${saturation}%, ${finalLightness}%, ${p.life / p.maxLife * 0.8})`

      // Add glow effect for fully assembled metallic particles
      if (p.assembled >= 1) {
        const glowGradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 3)
        glowGradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)')
        glowGradient.addColorStop(0.5, renderColor)
        glowGradient.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = glowGradient
        ctx.fill()
      }
    } else {
      renderColor = p.color
    }

    ctx.fillStyle = renderColor
    ctx.globalAlpha = p.life / p.maxLife * 0.8
    ctx.fill()
    ctx.globalAlpha = 1
  }

  // Burst particles on theme change with metallic segment assembly/disassembly
  const handleThemeChange = async () => {
    // Clear existing timeout from previous burst
    if (themeChangeTimeoutRef.current) {
      clearTimeout(themeChangeTimeoutRef.current)
    }

    // Set transition state to assembling
    setTransitionState('assembling')

    // Burst 80 particles on theme change with staggered start
    const burstParticles = []

    for (let i = 0; i < 80; i++) {
      // Stagger the start of each particle's assembly
      const startDelay = (i / 80) * 200

      const angle = (i / 80) * Math.PI * 2
      const velocity = 6 + Math.random() * 4
      const vx = Math.cos(angle) * velocity
      const vy = Math.sin(angle) * velocity

      burstParticles.push({
        id: `burst-${Date.now()}-${i}`,
        x: 400,
        y: 300,
        vx,
        vy,
        radius: 4 + Math.random() * 3,
        color: theme === 'light' ? 'hsl(234, 74%, 112)' : 'hsl(245, 158, 166)',
        life: 120,
        maxLife: 120,
        isMetallic: Math.random() > 0.3,
        type: 'burst',
        startTime: Date.now() + startDelay,
        assemblyProgress: 0,
        assembled: false
      })
    }

    particlesRef.current = [...particlesRef.current, ...burstParticles]

    // Schedule transition state reset after burst completes
    // The assembly animation runs continuously, so we just need to wait for particles to fade
    themeChangeTimeoutRef.current = setTimeout(() => {
      // Fade out burst particles over time
      setTransitionState('disassembling')

      // Reset assembly progress on burst particles
      burstParticles.forEach(p => {
        p.assemblyProgress = 0
        p.assembled = false
      })

      // Return to idle after a brief delay
      setTimeout(() => {
        setTransitionState('idle')
      }, 1000)
    }, 1200)
  }

  // Listen for theme changes from useTheme hook
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'theme') {
        setTheme(e.newValue || 'light')
        handleThemeChange()
      }
    }

    const checkTheme = () => {
      const stored = localStorage.getItem('theme')
      if (stored && stored !== theme) {
        setTheme(stored)
        handleThemeChange()
      }
    }

    // Initial check
    checkTheme()

    // Listen for storage changes
    window.addEventListener('storage', handleStorageChange)

    // Listen for system preference changes
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = (e) => {
      if (!localStorage.getItem('theme')) {
        setTheme(e.matches ? 'dark' : 'light')
        handleThemeChange()
      }
    }
    mq.addEventListener('change', handler)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      mq.removeEventListener('change', handler)
    }
  }, [])

  // When theme changes via toggle, trigger the nanotech transition
  useEffect(() => {
    // This effect runs whenever theme state changes from the hook
    // The handleThemeChange is called from the storage listener above
  }, [theme])

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={600}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 0,
        pointerEvents: 'none',
        width: '100%',
        height: '100%'
      }}
    />
  )
}