import MenuItem from '../MenuItem/MenuItem';

const LIST_VARIANT_CLASSES = {
  header: 'flex items-center justify-center gap-3.5 2xl:gap-5',
  mobile: 'flex flex-col gap-[0.45rem]',
  footer: 'grid gap-[0.45rem]',
};

export function Menu({
  items = [],
  variant = 'header',
  ariaLabel = 'Навигация',
  onNavigate,
  className = '',
}) {
  if (variant === 'footer' && items.length > 4) {
    const splitIdx = Math.ceil(items.length / 2);
    const leftItems = items.slice(0, splitIdx);
    const rightItems = items.slice(splitIdx);

    return (
      <nav
        className={`grid grid-cols-1 sm:grid-cols-2 gap-x-8 xl:gap-x-10 gap-y-[0.45rem] ${className}`.trim()}
        aria-label={ariaLabel}
      >
        <ul className="m-0 p-0 list-none grid gap-[0.45rem] content-start">
          {leftItems.map((item) => (
            <MenuItem
              key={`${variant}-${item.href}-${item.label}`}
              label={item.label}
              href={item.href}
              variant={variant}
              onSelect={onNavigate}
            />
          ))}
        </ul>
        <ul className="m-0 p-0 list-none grid gap-[0.45rem] content-start">
          {rightItems.map((item) => (
            <MenuItem
              key={`${variant}-${item.href}-${item.label}`}
              label={item.label}
              href={item.href}
              variant={variant}
              onSelect={onNavigate}
            />
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <nav className={className} aria-label={ariaLabel}>
      <ul
        className={`m-0 p-0 list-none ${LIST_VARIANT_CLASSES[variant] || LIST_VARIANT_CLASSES.header}`}
      >
        {items.map((item) => (
          <MenuItem
            key={`${variant}-${item.href}-${item.label}`}
            label={item.label}
            href={item.href}
            variant={variant}
            onSelect={onNavigate}
          />
        ))}
      </ul>
    </nav>
  );
}

export default Menu;
