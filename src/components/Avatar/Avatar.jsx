import Icon from '../Icon/Icon';

const SIZE_CLASSES = {
  sm: 'w-8 h-8 text-sm',
  md: 'w-[2.35rem] h-[2.35rem] text-base',
  lg: 'w-12 h-12 text-xl',
};

export function Avatar({
  src,
  alt = 'Аватар пользователя',
  name = '',
  size = 'md',
  tabIndex,
  className = '',
}) {
  const initial = name ? name.trim().charAt(0).toUpperCase() : '';

  return (
    <span
      tabIndex={tabIndex}
      className={`inline-flex items-center justify-center rounded-full overflow-hidden shrink-0 bg-[#174d3b]/12 dark:bg-white/12 text-[#174d3b] dark:text-[#e7b34c] border border-[#dce4dc] dark:border-[#2f4539] font-extrabold select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174d3b]/40 dark:focus-visible:ring-[#e7b34c]/40 ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`.trim()}
      aria-label={alt}
    >
      {src ? (
        <img
          className="w-full h-full object-cover"
          src={src}
          alt={alt}
          loading="lazy"
        />
      ) : initial ? (
        <span className="leading-none">{initial}</span>
      ) : (
        <Icon name="user" size={size === 'sm' ? 'sm' : 'md'} />
      )}
    </span>
  );
}

export default Avatar;
