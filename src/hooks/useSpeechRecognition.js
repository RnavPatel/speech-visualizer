import { useRef, useCallback } from 'react'

// Wraps the Web Speech API.
// onResult(text, isFinal, confidence) fires as speech is recognized.
// Only works in Chrome/Chromium.
export function useSpeechRecognition({ onResult, onEnd }) {
  const recognitionRef = useRef(null)

  const start = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      alert('Speech recognition is only supported in Chrome. Please open this in Chrome.')
      return
    }

    const recognition = new SR()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        const text = result[0].transcript
        const confidence = result[0].confidence
        const isFinal = result.isFinal
        onResult(text, isFinal, confidence)
      }
    }

    recognition.onend = () => {
      onEnd?.()
    }

    recognition.onerror = (e) => {
      if (e.error !== 'no-speech') console.error('Speech recognition error:', e.error)
    }

    recognition.start()
    recognitionRef.current = recognition
  }, [onResult, onEnd])

  const stop = useCallback(() => {
    recognitionRef.current?.stop()
    recognitionRef.current = null
  }, [])

  return { start, stop }
}
