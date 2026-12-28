import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useSpeechRecognition } from './useSpeechRecognition'

describe('useSpeechRecognition', () => {
  it('sets the chosen locale on the recognition instance', () => {
    let recognitionLanguage = ''
    class FakeSpeechRecognition {
      continuous = false
      interimResults = false
      lang = ''
      onstart: (() => void) | null = null
      onresult: ((event: Event) => void) | null = null
      onerror: ((event: Event) => void) | null = null
      onend: (() => void) | null = null
      start() {
        recognitionLanguage = this.lang
      }
      stop() {}
      abort() {}
    }

    Object.defineProperty(window, 'SpeechRecognition', {
      configurable: true,
      value: FakeSpeechRecognition,
    })
    const { result } = renderHook(() => useSpeechRecognition(undefined, 'en-GB'))

    act(() => result.current.start())

    expect(recognitionLanguage).toBe('en-GB')
  })

  describe('after pressing Stop', () => {
    type Result = { isFinal: boolean; 0: { transcript: string } }
    class ControlledRecognition {
      static instances: ControlledRecognition[] = []
      onstart: (() => void) | null = null
      onresult: ((event: { resultIndex: number; results: Result[] }) => void) | null = null
      onerror: ((event: { error: string }) => void) | null = null
      onend: (() => void) | null = null
      constructor() {
        ControlledRecognition.instances.push(this)
      }
      start() {}
      stop() {}
      abort() {}
      hear(transcript: string, isFinal: boolean) {
        this.onresult?.({ resultIndex: 0, results: [{ isFinal, 0: { transcript } }] })
      }
    }

    function setup() {
      ControlledRecognition.instances = []
      Object.defineProperty(window, 'SpeechRecognition', {
        configurable: true,
        value: ControlledRecognition,
      })
      return renderHook(() => useSpeechRecognition())
    }

    it('does not repeat the sentence when the final text differs from the preview', () => {
      const { result } = setup()
      act(() => result.current.start())
      const [recognition] = ControlledRecognition.instances
      act(() => recognition.hear('i fixed the bug', false))
      act(() => result.current.stop())
      expect(result.current.transcript).toBe('i fixed the bug')

      act(() => recognition.hear('I fixed the bug.', true))
      act(() => recognition.onend?.())
      expect(result.current.transcript).toBe('I fixed the bug.')
    })

    it('keeps the preview when the browser sends no final text', () => {
      const { result } = setup()
      act(() => result.current.start())
      const [recognition] = ControlledRecognition.instances
      act(() => recognition.hear('i fixed the bug', false))
      act(() => result.current.stop())
      act(() => recognition.onend?.())
      expect(result.current.transcript).toBe('i fixed the bug')
    })

    it('is not interrupted by the previous recording when it restarts quickly', () => {
      const { result } = setup()
      act(() => result.current.start())
      act(() => result.current.stop())
      act(() => result.current.start())
      const [previous] = ControlledRecognition.instances
      act(() => {
        previous.onerror?.({ error: 'aborted' })
        previous.onend?.()
      })
      expect(result.current.isListening).toBe(true)
      expect(result.current.error).toBeNull()
    })
  })
})
