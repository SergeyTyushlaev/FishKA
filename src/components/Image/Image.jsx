const FIT_CLASSES = {
  cover: 'object-cover',
  contain: 'object-contain',
};

const VARIANT_CLASSES = {
  default: 'rounded-xl',
  circle: 'rounded-full',
  hero: 'w-full h-45 sm:h-75 lg:h-102.5 rounded-2xl lg:rounded-[1.25rem] shadow-[0_12px_35px_rgba(0,0,0,0.14)]',
  product: 'max-h-full max-w-full mix-blend-multiply',
};

export function Image({
  src,
  alt,
  loading = 'lazy',
  fit = 'cover',
  variant = 'default',
  className = '',
}) {
  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      className={`block max-w-full ${FIT_CLASSES[fit] || FIT_CLASSES.cover} ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.default} ${className}`.trim()}
    />
  );
}

export default Image;
