import { iconPaths, type IconName } from './iconPaths'

export interface IconProps {
  name: IconName
  className?: string
}

export function Icon({ name, className = '' }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={`size-6 shrink-0 ${className}`}
      fill="currentColor"
      viewBox="0 -960 960 960"
    >
      <path d={iconPaths[name]} />
    </svg>
  )
}
