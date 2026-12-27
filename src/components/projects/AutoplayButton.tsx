interface Props {
  playing: boolean;
  onToggle: () => void;
}

/** Pause/play control for demos that advance on their own. */
export default function AutoplayButton({ playing, onToggle }: Props) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface px-3.5 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-fg"
    >
      <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
        <path d={playing ? 'M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z' : 'M3 1.5 10 6l-7 4.5z'} />
      </svg>
      {playing ? 'Pause' : 'Play'}
    </button>
  );
}
