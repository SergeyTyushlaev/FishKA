const POSITION_CLASSES = {
  bottom:
    'top-[calc(100%+8px)] left-1/2 -translate-x-1/2 -translate-y-1 group-hover:translate-y-0 group-has-focus-visible:translate-y-0',
  top:
    'bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2 translate-y-1 group-hover:translate-y-0 group-has-focus-visible:translate-y-0',
  'top-end':
    'bottom-[calc(100%+8px)] right-0 translate-y-1 group-hover:translate-y-0 group-has-focus-visible:translate-y-0',
  left:
    'right-[calc(100%+8px)] top-1/2 -translate-y-1/2 translate-x-1 group-hover:translate-x-0 group-has-focus-visible:translate-x-0',
  right:
    'left-[calc(100%+8px)] top-1/2 -translate-y-1/2 -translate-x-1 group-hover:translate-x-0 group-has-focus-visible:translate-x-0',
};

export function Tooltip({
  text,
  position = 'bottom',
  subtle = false,
  children,
  className = '',
}) {
  if (!text) return children;

  const toneClass = subtle
    ? 'px-2 py-[0.2rem] rounded-md bg-[#202923]/75 dark:bg-[#1b2b23]/88 text-white/90 dark:text-[#dce8e0]/85 border border-white/10 dark:border-[#2f4539]/80 text-[0.68rem] font-medium shadow-sm'
    : 'px-[0.65rem] py-[0.3rem] rounded-lg bg-[#202923]/92 dark:bg-[#22352b] text-white dark:text-[#dce8e0] border border-white/12 dark:border-[#2f4539] text-[0.72rem] font-semibold shadow-[0_6px_16px_rgba(0,0,0,0.18)] dark:shadow-[0_8px_20px_rgba(0,0,0,0.38)]';

  return (
    <span className={`group relative inline-flex items-center ${className}`.trim()}>
      <span className="inline-flex items-center">{children}</span>
      <span
        role="tooltip"
        className={`absolute z-60 leading-[1.35] whitespace-nowrap backdrop-blur-[6px] opacity-0 invisible pointer-events-none transition-all duration-200 group-hover:opacity-100 group-hover:visible group-has-focus-visible:opacity-100 group-has-focus-visible:visible ${toneClass} ${POSITION_CLASSES[position] || POSITION_CLASSES.bottom}`}
      >
        {text}
      </span>
    </span>
  );
}

export default Tooltip;
