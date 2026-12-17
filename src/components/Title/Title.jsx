const VALID_LEVELS = [1, 2, 3, 4, 5, 6];

const SIZE_CLASSES = {
  h1: 'text-[1.75rem] sm:text-[2.25rem] lg:text-[2.85rem]',
  h2: 'text-[1.5rem] sm:text-[1.875rem] lg:text-[2.125rem]',
  h3: 'text-[1.25rem]',
  h4: 'text-[1.0625rem]',
  h5: 'text-[0.9375rem]',
  h6: 'text-[0.875rem]',
};

const ALIGN_CLASSES = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

export function Title({
  level = 2,
  size,
  align = 'left',
  inverse = false,
  children,
  className = '',
  id,
}) {
  const safeLevel = VALID_LEVELS.includes(Number(level)) ? Number(level) : 2;
  const Tag = `h${safeLevel}`;
  const sizeKey = size || `h${safeLevel}`;
  const colorClass = inverse ? 'text-white' : 'text-[#202923] dark:text-white';

  return (
    <Tag
      id={id}
      className={`m-0 font-bold leading-tight transition-colors duration-200 ${colorClass} ${SIZE_CLASSES[sizeKey] || SIZE_CLASSES.h2} ${ALIGN_CLASSES[align] || ALIGN_CLASSES.left} ${className}`.trim()}
    >
      {children}
    </Tag>
  );
}

export default Title;
