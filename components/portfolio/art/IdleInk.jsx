export default function IdleInk({ text }) {
  return (
    <span className="idle-ink">
      {text}<span className="idle-ink-layer" aria-hidden="true" data-ink={text} />
    </span>
  );
}
