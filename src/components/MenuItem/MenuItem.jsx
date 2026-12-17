import { NavLink } from 'react-router';

export function MenuItem({
  label,
  href,
  variant = 'header',
  onSelect,
}) {
  return (
    <li className="list-none">
      <NavLink
        to={href}
        end={href === '/'}
        onClick={() => {
          if (onSelect) onSelect(href);
        }}
        className={({ isActive }) => {
          if (variant === 'mobile') {
            return [
              'block w-full p-3 rounded-xl font-bold text-center no-underline transition-colors duration-200',
              isActive
                ? 'text-[#174d3b] dark:text-[#e7b34c] font-bold bg-slate-50 dark:bg-white/6'
                : 'text-[#202923] dark:text-white hover:text-[#174d3b] dark:hover:text-[#e7b34c]',
            ].join(' ');
          }

          if (variant === 'footer') {
            return [
              'inline-block font-semibold text-[0.9375rem] py-[0.2rem] no-underline transition-colors duration-200',
              isActive
                ? 'text-[#e7b34c] font-bold'
                : 'text-[#d3e0d7] hover:text-white hover:underline',
            ].join(' ');
          }

          return [
            'inline-block text-[0.875rem] 2xl:text-[0.9375rem] font-bold no-underline whitespace-nowrap transition-colors duration-200',
            isActive
              ? 'text-[#174d3b] dark:text-[#e7b34c] font-bold underline decoration-2 underline-offset-[6px]'
              : 'text-[#202923] dark:text-white hover:text-[#174d3b] dark:hover:text-[#e7b34c]',
          ].join(' ');
        }}
      >
        {label}
      </NavLink>
    </li>
  );
}

export default MenuItem;
