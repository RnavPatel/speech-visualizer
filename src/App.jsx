import { useState, useCallback, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useAudioAnalyzer } from './hooks/useAudioAnalyzer'
import { useSpeechRecognition } from './hooks/useSpeechRecognition'
import { normalizeAmplitude } from './utils/prosodyUtils'
import { WaveformOrb } from './components/WaveformOrb'
import { LiveTranscript } from './components/LiveTranscript'
import { RecordButton } from './components/RecordButton'
import './index.css'

// App states: 'idle' | 'recording' | 'done'
export default function App() {
  const [appState, setAppState] = useState('idle')
  const [amplitude, setAmplitude] = useState(0)
  const [interimText, setInterimText] = useState('')
  const [finalText, setFinalText] = useState('')

  const audioAnalyzer = useAudioAnalyzer({
    onAmplitude: useCallback((rms) => setAmplitude(normalizeAmplitude(rms)), []),
    onSilence: useCallback(() => {
      // Auto-stop after prolonged silence
      handleStop()
    }, []),
    silenceDuration: 2500,
  })

  const speechRecognition = useSpeechRecognition({
    onResult: useCallback((text, isFinal, confidence) => {
      if (isFinal) {
        setFinalText(prev => prev ? prev + ' ' + text : text)
        setInterimText('')
      } else {
        setInterimText(text)
      }
    }, []),
    onEnd: useCallback(() => {}, []),
  })

  const handleStart = async () => {
    setFinalText('')
    setInterimText('')
    setAmplitude(0)
    setAppState('recording')
    await audioAnalyzer.start()
    speechRecognition.start()
  }

  const handleStop = () => {
    audioAnalyzer.stop()
    speechRecognition.stop()
    setAmplitude(0)
    setInterimText('')
    setAppState('done')
  }

  const handleReset = () => {
    setAppState('idle')
    setFinalText('')
    setInterimText('')
    setAmplitude(0)
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 48,
        padding: 40,
      }}
    >
      {/* Header */}
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: 11, letterSpacing: '0.2em', color: '#555', textTransform: 'uppercase', marginBottom: 12 }}>
          Speech Visualizer
        </p>
        <h1 style={{ fontSize: 24, fontWeight: 400, color: '#f0f0f0', letterSpacing: '-0.02em' }}>
          {appState === 'idle' && "Speak. We'll show you what was said \u2014 and how."}
          {appState === 'recording' && 'Listening...'}
          {appState === 'done' && "Here's what we heard."}
        </h1>
      </div>

      {/* Orb — only visible while recording */}
      <AnimatePresence>
        {appState === 'recording' && (
          <motion.div
            key="orb"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.3 }}
          >
            <WaveformOrb amplitude={amplitude} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live transcript */}
      <AnimatePresence>
        {(appState === 'recording' || appState === 'done') && (
          <motion.div
            key="transcript"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            style={{ width: '100%', maxWidth: 600 }}
          >
            <LiveTranscript interimText={interimText} finalText={finalText} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Raw data debug panel — visible in done state so we can see the data */}
      <AnimatePresence>
        {appState === 'done' && finalText && (
          <motion.div
            key="debug"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            style={{
              padding: '16px 24px',
              border: '1px solid #222',
              borderRadius: 8,
              maxWidth: 600,
              width: '100%',
              textAlign: 'left',
            }}
          >
            <p style={{ fontSize: 11, letterSpacing: '0.15em', color: '#444', textTransform: 'uppercase', marginBottom: 10 }}>
              Raw data — phase 1 proof
            </p>
            <p style={{ fontSize: 13, color: '#666', lineHeight: 1.6 }}>
              Word count: <span style={{ color: '#f0f0f0' }}>{finalText.split(' ').filter(Boolean).length}</span>
            </p>
            <p style={{ fontSize: 13, color: '#666', lineHeight: 1.6 }}>
              Transcript: <span style={{ color: '#f0f0f0' }}>{finalText}</span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 16 }}>
        {appState !== 'recording' ? (
          <RecordButton isRecording={false} onClick={appState === 'done' ? handleReset : handleStart} />
        ) : (
          <RecordButton isRecording={true} onClick={handleStop} />
        )}
      </div>

      {appState === 'done' && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{ fontSize: 12, color: '#444' }}
        >
          Analysis view coming next. This confirms the data pipeline works.
        </motion.p>
      )}
    </div>
  )
}
