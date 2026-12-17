const VARIANT_CLASSES = {
  primary:
    'border border-transparent bg-[#174d3b] text-white enabled:hover:bg-[#103629] enabled:hover:-translate-y-0.5',
  accent:
    'border border-transparent bg-[#e7b34c] text-[#202923] dark:text-[#111a15] enabled:hover:bg-[#d9a23a] enabled:hover:-translate-y-0.5',
  outline:
    'bg-transparent border-2 border-[#174d3b] text-[#174d3b] enabled:hover:bg-[#174d3b] enabled:hover:text-white enabled:hover:-translate-y-0.5 dark:border-[#e7b34c] dark:text-[#e7b34c] dark:enabled:hover:bg-[#e7b34c] dark:enabled:hover:text-[#111a15]',
  subtle:
    'bg-transparent border border-[#dce4dc] dark:border-[#2f4539] text-[#202923] dark:text-white enabled:hover:bg-[#174d3b]/6 dark:enabled:hover:bg-white/6 enabled:hover:-translate-y-0.5',
  ghost:
    'border border-transparent bg-transparent text-[#202923] dark:text-white enabled:hover:text-[#174d3b] dark:enabled:hover:text-[#e7b34c]',
  danger:
    'bg-transparent border border-[#dce4dc] dark:border-[#2f4539] text-[#68756c] dark:text-[#dce8e0] enabled:hover:border-[#ef4444] enabled:hover:text-[#ef4444]',
  icon:
    'border border-transparent bg-[#174d3b]/[0.07] dark:bg-white/12 text-[#202923] dark:text-white px-3 py-[0.55rem] text-[1.05rem] enabled:hover:-translate-y-0.5',
};

const SIZE_CLASSES = {
  sm: 'px-[0.85rem] py-[0.45rem] text-[0.8125rem]',
  md: 'px-5 py-[0.65rem] text-[0.9375rem]',
  lg: 'px-6 py-[0.85rem] text-base',
};

const GHOST_SIZE_CLASSES = {
  sm: 'px-2 py-[0.45rem] text-[0.8125rem]',
  md: 'px-2 py-[0.65rem] text-[0.9375rem]',
  lg: 'px-2 py-[0.85rem] text-base',
};

export function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  fullWidth = false,
  className = '',
  ariaLabel,
  title,
  ...rest
}) {
  const sizeClass =
    variant === 'icon'
      ? ''
      : variant === 'ghost'
        ? GHOST_SIZE_CLASSES[size] || GHOST_SIZE_CLASSES.md
        : SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      title={title}
      {...rest}
      className={[
        'inline-flex items-center justify-center gap-[0.45rem] rounded-xl font-bold cursor-pointer no-underline whitespace-nowrap transition-all duration-200 disabled:opacity-45 disabled:cursor-not-allowed',
        sizeClass,
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </button>
  );
}

export default Button;
