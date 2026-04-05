import { motion, AnimatePresence } from 'framer-motion'

// Shows the rolling transcript while recording.
// interimText: what's being said right now (not final)
// finalText: all confirmed text so far
export function LiveTranscript({ interimText, finalText }) {
  return (
    <div className="text-center px-8 max-w-2xl mx-auto" style={{ minHeight: 80 }}>
      <p style={{ fontSize: 18, lineHeight: 1.7, color: '#888', letterSpacing: '0.01em' }}>
        <span style={{ color: '#f0f0f0' }}>{finalText}</span>
        {finalText && interimText && ' '}
        <motion.span
          style={{ color: '#555' }}
          animate={{ opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          {interimText}
        </motion.span>
      </p>
    </div>
  )
}
