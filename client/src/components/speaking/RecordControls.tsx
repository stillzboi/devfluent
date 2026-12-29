import { Button, Icon } from '../ui'

interface RecordControlsProps {
  isListening: boolean
  isSupported: boolean
  hasTranscript: boolean
  isEvaluating: boolean
  isSettingsReady?: boolean
  onRecordToggle: () => void
  onEvaluate: () => void
}

export function RecordControls({
  isListening,
  isSupported,
  hasTranscript,
  isEvaluating,
  isSettingsReady = true,
  onRecordToggle,
  onEvaluate,
}: RecordControlsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
      <Button
        aria-pressed={isListening}
        className="gap-2 border-light-secondary bg-light-secondary text-light-on-secondary hover:opacity-90"
        disabled={(!isSupported && !isListening) || !isSettingsReady}
        onClick={onRecordToggle}
      >
        <Icon name={isListening ? 'stop' : 'mic'} />
        {isListening ? 'Stop' : 'Record Answer'}
      </Button>

      <Button isLoading={isEvaluating}
        disabled={!hasTranscript || isListening || isEvaluating}
        onClick={onEvaluate}
      >
        {isEvaluating ? 'Evaluating…' : 'Evaluate Transcript'}
      </Button>
    </div>
  )
}
