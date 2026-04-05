import { motion } from 'framer-motion'

// The live listening indicator. Amplitude drives size and glow.
export function WaveformOrb({ amplitude }) {
  const scale = 1 + amplitude * 1.4
  const opacity = 0.4 + amplitude * 0.6
  const blur = 20 + amplitude * 40

  return (
    <div className="flex items-center justify-center" style={{ height: 200 }}>
      {/* Outer glow */}
      <motion.div
        className="absolute rounded-full"
        style={{ background: '#ffffff', width: 80, height: 80 }}
        animate={{ scale: scale * 1.6, opacity: opacity * 0.15 }}
        transition={{ duration: 0.05 }}
      />
      {/* Core orb */}
      <motion.div
        className="rounded-full"
        style={{
          width: 80,
          height: 80,
          background: `radial-gradient(circle, rgba(255,255,255,${opacity}) 0%, rgba(180,180,180,${opacity * 0.6}) 100%)`,
          boxShadow: `0 0 ${blur}px ${blur / 2}px rgba(255,255,255,${opacity * 0.4})`,
        }}
        animate={{ scale }}
        transition={{ duration: 0.05 }}
      />
    </div>
  )
}
