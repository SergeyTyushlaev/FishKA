import Title from '../Title/Title';
import Text from '../Text/Text';

const VARIANT_CLASSES = {
  default: 'py-10 md:py-16',
  compact: 'py-8 md:py-11',
  newsletter:
    'py-5 bg-linear-to-br from-[#174d3b]/6 to-[#e7b34c]/12 dark:from-[#18261f]/90 dark:to-[#1b2b23]/90 border-t border-[#dce4dc] dark:border-[#2f4539]',
};

export function Section({
  id,
  title,
  titleLevel = 2,
  subtitle,
  badge,
  align = 'left',
  variant = 'default',
  className = '',
  children,
}) {
  const alignHeaderClass =
    align === 'center' ? 'items-center text-center' : 'items-start text-left';

  return (
    <section
      id={id}
      className={`scroll-mt-17 md:scroll-mt-13 ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.default} ${className}`.trim()}
    >
      <div className="w-full max-w-295 mx-auto px-5">
        {(badge || title || subtitle) && (
          <div className={`mb-7 flex flex-col gap-3 ${alignHeaderClass}`}>
            {badge && <Text variant="badge">{badge}</Text>}
            {title && (
              <Title level={titleLevel} align={align}>
                {title}
              </Title>
            )}
            {subtitle && (
              <Text variant="muted" align={align} className="max-w-180">
                {subtitle}
              </Text>
            )}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

export default Section;
