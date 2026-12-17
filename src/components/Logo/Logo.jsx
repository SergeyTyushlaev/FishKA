import { Link } from 'react-router';
import Image from '../Image/Image';

export function Logo({
  text = 'FishKA',
  href = '/',
  imageSrc = '/images/FishKA.webp',
  onClick,
  className = '',
}) {
  const accentSplit = text === 'FishKA';

  return (
    <Link
      to={href}
      onClick={onClick}
      className={`inline-flex items-center gap-3 text-[#174d3b] dark:text-white font-extrabold text-2xl no-underline transition-all duration-300 hover:scale-[1.04] ${className}`.trim()}
    >
      {imageSrc && (
        <Image
          src={imageSrc}
          alt={text}
          loading="eager"
          variant="circle"
          className="w-12 h-12 sm:w-14 sm:h-14 border border-[#dce4dc] dark:border-[#2f4539] shadow-[0_8px_24px_rgba(0,0,0,0.1)] shrink-0"
        />
      )}
      <span className="tracking-wide">
        {accentSplit ? (
          <>
            Fish<span className="text-[#e7b34c]">KA</span>
          </>
        ) : (
          text
        )}
      </span>
    </Link>
  );
}

export default Logo;
