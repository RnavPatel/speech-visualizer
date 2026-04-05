import { useRef, useCallback } from 'react'

// Samples microphone amplitude via Web Audio API.
// Calls onAmplitude(value 0-1) at ~30fps while active.
// Calls onSilence() when amplitude stays below threshold for silenceDuration ms.
export function useAudioAnalyzer({ onAmplitude, onSilence, silenceDuration = 1800, silenceThreshold = 0.02 }) {
  const contextRef = useRef(null)
  const analyzerRef = useRef(null)
  const sourceRef = useRef(null)
  const rafRef = useRef(null)
  const silenceTimerRef = useRef(null)
  const streamRef = useRef(null)

  const start = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    streamRef.current = stream

    const ctx = new AudioContext()
    const analyzer = ctx.createAnalyser()
    analyzer.fftSize = 256
    const source = ctx.createMediaStreamSource(stream)
    source.connect(analyzer)

    contextRef.current = ctx
    analyzerRef.current = analyzer
    sourceRef.current = source

    const data = new Uint8Array(analyzer.frequencyBinCount)

    const tick = () => {
      analyzer.getByteTimeDomainData(data)

      // RMS amplitude
      let sum = 0
      for (let i = 0; i < data.length; i++) {
        const normalized = (data[i] - 128) / 128
        sum += normalized * normalized
      }
      const rms = Math.sqrt(sum / data.length)
      onAmplitude(rms)

      // Silence detection
      if (rms < silenceThreshold) {
        if (!silenceTimerRef.current) {
          silenceTimerRef.current = setTimeout(() => {
            onSilence()
          }, silenceDuration)
        }
      } else {
        clearTimeout(silenceTimerRef.current)
        silenceTimerRef.current = null
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
  }, [onAmplitude, onSilence, silenceDuration, silenceThreshold])

  const stop = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    clearTimeout(silenceTimerRef.current)
    silenceTimerRef.current = null
    contextRef.current?.close()
    streamRef.current?.getTracks().forEach(t => t.stop())
    contextRef.current = null
    analyzerRef.current = null
    sourceRef.current = null
    streamRef.current = null
  }, [])

  return { start, stop }
}
