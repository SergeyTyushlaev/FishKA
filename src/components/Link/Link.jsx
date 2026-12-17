import { Link as RouterLink } from 'react-router';

const VARIANT_CLASSES = {
  inline:
    'text-[#174d3b] dark:text-[#e7b34c] font-bold hover:underline',
  footer:
    'text-[#d3e0d7] hover:text-white hover:underline',
  'button-primary':
    'inline-flex items-center justify-center gap-2 px-[1.35rem] py-[0.7rem] rounded-xl bg-[#174d3b] text-white font-bold hover:bg-[#103629] hover:-translate-y-0.5',
  'button-accent':
    'inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#e7b34c] text-[#202923] dark:text-[#111a15] font-bold hover:bg-[#d9a23a] hover:-translate-y-0.5',
  'button-outline':
    'inline-flex items-center justify-center gap-2 px-[1.35rem] py-[0.7rem] rounded-xl border-2 border-[#174d3b] text-[#174d3b] font-bold hover:bg-[#174d3b] hover:text-white hover:-translate-y-0.5 dark:border-[#e7b34c] dark:text-[#e7b34c] dark:hover:bg-[#e7b34c] dark:hover:text-[#111a15]',
};

export function Link({
  href = '#',
  children,
  variant = 'inline',
  external = false,
  onClick,
  className = '',
  ariaLabel,
}) {
  const classes =
    `no-underline cursor-pointer transition-all duration-200 ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.inline} ${className}`.trim();

  const isExternalOrProtocol =
    external ||
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    href.startsWith('#');

  if (isExternalOrProtocol) {
    return (
      <a
        href={href}
        onClick={onClick}
        aria-label={ariaLabel}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        className={classes}
      >
        {children}
      </a>
    );
  }

  return (
    <RouterLink
      to={href}
      onClick={onClick}
      aria-label={ariaLabel}
      className={classes}
    >
      {children}
    </RouterLink>
  );
}

export default Link;
