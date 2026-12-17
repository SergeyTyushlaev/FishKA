import { Link as RouterLink } from 'react-router';
import Image from '../Image/Image';
import Title from '../Title/Title';
import Text from '../Text/Text';

export function Card({
  image,
  imageAlt,
  title,
  titleLevel = 3,
  description,
  badge,
  price,
  oldPrice,
  actions,
  footerExtra,
  variant = 'product',
  onClick,
  href,
  className = '',
  children,
}) {
  const isClickable = Boolean(onClick || href);
  const isSurface = variant === 'surface';
  const isCategory = variant === 'category';
  const isPromo = variant === 'promo';

  const handleCardClick = (e) => {
    if (e.target.closest('button') || e.target.closest('a.card__inner-link')) {
      return;
    }
    if (onClick) {
      onClick(e);
    }
  };

  const cardClasses = [
    'flex flex-col h-full rounded-xl bg-white dark:bg-[#1b2b23] border border-[#dce4dc] dark:border-[#2f4539] no-underline text-inherit transition-all duration-300',
    isSurface ? 'overflow-visible p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.06)]' : 'overflow-hidden',
    isCategory ? 'p-6 text-center shadow-[0_1px_3px_rgba(0,0,0,0.06)]' : '',
    isPromo ? 'p-4 sm:p-6 rounded-2xl shadow-[0_20px_45px_rgba(0,0,0,0.16)]' : '',
    isClickable
      ? 'group cursor-pointer hover:-translate-y-1 hover:shadow-[0_12px_35px_rgba(0,0,0,0.14)] hover:border-[#e7b34c]'
      : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const mediaClasses = isPromo
    ? 'bg-white flex items-center justify-center h-40 sm:h-57.5 rounded-xl mb-4 p-4 shrink-0 overflow-hidden'
    : 'bg-white flex items-center justify-center h-55 p-4 shrink-0 overflow-hidden';

  const bodyClasses = [
    'flex flex-col grow',
    isCategory || isPromo || isSurface
      ? 'bg-transparent border-t-0 p-0'
      : 'p-4 md:p-5 bg-[#dce4dc]/22 dark:bg-[#1b2b23] border-t border-[#dce4dc] dark:border-[#2f4539] transition-colors duration-300',
    isCategory ? 'items-center' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {image && (
        <div className={mediaClasses}>
          <Image
            src={image}
            alt={imageAlt || title || 'Изображение'}
            fit="contain"
            variant="product"
            className={`w-full h-full transition-transform duration-500 ease-out ${
              isClickable ? 'group-hover:scale-105' : ''
            }`.trim()}
          />
        </div>
      )}

      <div className={bodyClasses}>
        {badge && (
          <span className="inline-block text-[0.7rem] font-bold uppercase tracking-wider text-[#68756c] dark:text-[#dce8e0] mb-1">
            {badge}
          </span>
        )}
        {title && (
          <Title
            level={titleLevel}
            size="h4"
            className={`line-clamp-2 ${
              isCategory ? 'text-xl! mb-[0.45rem]' : ''
            }`.trim()}
          >
            {title}
          </Title>
        )}
        {description && (
          <Text
            variant="muted"
            className="mt-2 text-[0.8125rem] md:text-sm line-clamp-2"
          >
            {description}
          </Text>
        )}
        {children}

        {(price !== undefined || actions || footerExtra) && (
          <div className="mt-auto pt-4 flex justify-between items-center gap-2">
            {price !== undefined && (
              <div className="flex flex-col">
                {oldPrice && (
                  <span className="text-xs text-[#68756c] dark:text-[#dce8e0] line-through tabular-nums">
                    {oldPrice}
                  </span>
                )}
                <Text
                  variant="price"
                  as="p"
                  className="text-[1.15rem] md:text-xl tabular-nums"
                >
                  {typeof price === 'number' ? (
                    <>
                      {price.toFixed(2)}{' '}
                      <span className="text-sm">BYN</span>
                    </>
                  ) : (
                    price
                  )}
                </Text>
              </div>
            )}
            {actions && <div className="shrink-0">{actions}</div>}
            {footerExtra}
          </div>
        )}
      </div>
    </>
  );

  if (href) {
    const isExternal =
      href.startsWith('http://') ||
      href.startsWith('https://') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:');
    if (isExternal) {
      return (
        <a href={href} onClick={onClick} className={cardClasses}>
          {content}
        </a>
      );
    }
    return (
      <RouterLink to={href} onClick={onClick} className={cardClasses}>
        {content}
      </RouterLink>
    );
  }

  return (
    <article
      onClick={onClick ? handleCardClick : undefined}
      className={cardClasses}
    >
      {content}
    </article>
  );
}

export default Card;
