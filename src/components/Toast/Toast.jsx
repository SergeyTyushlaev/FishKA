import Icon from '../Icon/Icon';

const TOAST_ICON_MAP = {
  '✅': { name: 'check-circle', tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/15' },
  success: { name: 'check-circle', tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/15' },
  '⚠️': { name: 'alert', tone: 'text-[#d97706] dark:text-[#e7b34c] bg-[#e7b34c]/20' },
  warning: { name: 'alert', tone: 'text-[#d97706] dark:text-[#e7b34c] bg-[#e7b34c]/20' },
  '🛒': { name: 'cart', tone: 'text-[#174d3b] dark:text-[#e7b34c] bg-[#174d3b]/12 dark:bg-[#e7b34c]/18' },
  cart: { name: 'cart', tone: 'text-[#174d3b] dark:text-[#e7b34c] bg-[#174d3b]/12 dark:bg-[#e7b34c]/18' },
  '📊': { name: 'compare', tone: 'text-[#174d3b] dark:text-[#e7b34c] bg-[#174d3b]/12 dark:bg-[#e7b34c]/18' },
  compare: { name: 'compare', tone: 'text-[#174d3b] dark:text-[#e7b34c] bg-[#174d3b]/12 dark:bg-[#e7b34c]/18' },
  '❤️': { name: 'heart-filled', tone: 'text-[#ef4444] bg-[#ef4444]/15' },
  '🤍': { name: 'heart', tone: 'text-[#68756c] dark:text-[#dce8e0] bg-[#174d3b]/10 dark:bg-white/10' },
  heart: { name: 'heart-filled', tone: 'text-[#ef4444] bg-[#ef4444]/15' },
  '✉️': { name: 'mail', tone: 'text-[#174d3b] dark:text-[#e7b34c] bg-[#174d3b]/12 dark:bg-[#e7b34c]/18' },
  mail: { name: 'mail', tone: 'text-[#174d3b] dark:text-[#e7b34c] bg-[#174d3b]/12 dark:bg-[#e7b34c]/18' },
  '💳': { name: 'credit-card', tone: 'text-[#d97706] dark:text-[#e7b34c] bg-[#e7b34c]/20' },
  card: { name: 'credit-card', tone: 'text-[#d97706] dark:text-[#e7b34c] bg-[#e7b34c]/20' },
  '👋': { name: 'user', tone: 'text-[#174d3b] dark:text-[#e7b34c] bg-[#174d3b]/12 dark:bg-[#e7b34c]/18' },
  info: { name: 'info', tone: 'text-[#174d3b] dark:text-[#e7b34c] bg-[#174d3b]/12 dark:bg-[#e7b34c]/18' },
};

export function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const mapped = TOAST_ICON_MAP[toast.icon] || TOAST_ICON_MAP.warning;

  return (
    <div
      className="fixed bottom-5 left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:bottom-10 md:right-10 z-200 flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-white dark:bg-[#1b2b23] border border-[#dce4dc] dark:border-[#2f4539] shadow-[0_10px_40px_rgba(0,0,0,0.18)] text-[#202923] dark:text-white font-bold text-sm md:text-[0.9375rem] w-[90%] md:w-auto max-w-110"
      role="status"
      aria-live="polite"
    >
      <span
        className={`inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0 ${mapped.tone}`.trim()}
      >
        <Icon name={mapped.name} size="md" />
      </span>
      <span className="flex-1">{toast.message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Скрыть уведомление"
          className="ml-1 w-6 h-6 rounded-full inline-flex items-center justify-center bg-transparent border-0 text-[#68756c] dark:text-[#dce8e0] hover:text-[#202923] dark:hover:text-white cursor-pointer shrink-0"
        >
          <Icon name="close" size="sm" />
        </button>
      )}
    </div>
  );
}

export default Toast;
