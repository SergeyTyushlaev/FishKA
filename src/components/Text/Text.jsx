const VARIANT_CLASSES = {
  body: 'text-base text-[#202923] dark:text-white',
  muted: 'text-[0.95rem] text-[#68756c] dark:text-[#dce8e0]',
  lead: 'text-sm sm:text-[1.05rem] text-[#68756c] dark:text-[#dce8e0]',
  small: 'text-[0.8125rem] text-[#68756c] dark:text-[#dce8e0]',
  badge:
    'inline-flex items-center justify-center px-[0.95rem] py-[0.35rem] rounded-full text-[0.8125rem] font-bold bg-white text-[#202923] border border-[#dce4dc] shadow-[0_1px_3px_rgba(0,0,0,0.06)] dark:bg-white/10 dark:text-white dark:border-white/15',
  'promo-badge':
    'inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#e7b34c] text-[#202923]',
  'promo-badge-new':
    'inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#ff6b5b] text-white',
  price: 'text-[1.15rem] font-extrabold text-[#e7b34c] whitespace-nowrap leading-[1.1]',
  footer: 'text-sm text-[#d3e0d7]',
};

const ALIGN_CLASSES = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

export function Text({
  variant = 'body',
  as: Tag = 'p',
  align = 'left',
  children,
  className = '',
  title,
}) {
  return (
    <Tag
      title={title}
      className={`m-0 leading-[1.6] transition-colors duration-200 ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.body} ${ALIGN_CLASSES[align] || ALIGN_CLASSES.left} ${className}`.trim()}
    >
      {children}
    </Tag>
  );
}

export default Text;
