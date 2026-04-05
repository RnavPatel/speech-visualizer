import { motion } from 'framer-motion'

export function RecordButton({ isRecording, onClick }) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      style={{
        padding: '14px 36px',
        borderRadius: 999,
        border: isRecording ? '1px solid #555' : '1px solid #f0f0f0',
        background: isRecording ? 'transparent' : '#f0f0f0',
        color: isRecording ? '#888' : '#0a0a0a',
        fontSize: 14,
        fontWeight: 500,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        cursor: 'pointer',
      }}
      transition={{ duration: 0.15 }}
    >
      {isRecording ? 'Stop' : 'Start Recording'}
    </motion.button>
  )
}
