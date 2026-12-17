import { useState } from 'react';
import { useNavigate } from 'react-router';
import Logo from '../Logo/Logo';
import Menu from '../Menu/Menu';
import Button from '../Button/Button';
import Icon from '../Icon/Icon';
import Avatar from '../Avatar/Avatar';
import Tooltip from '../Tooltip/Tooltip';

export function Header({
  menuItems = [],
  onNavigate,
  theme = 'theme-light',
  onToggleTheme,
  cartCount = 0,
  favoritesCount = 0,
  compareCount = 0,
  currentUser = null,
  onOpenLogin,
  onOpenRegister,
  onLogout,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleNavSelect = () => {
    setMobileOpen(false);
    if (onNavigate) onNavigate();
  };

  const handleGoToFavorites = () => {
    setMobileOpen(false);
    navigate('/favorites');
  };

  const handleGoToCompare = () => {
    setMobileOpen(false);
    navigate('/compare');
  };

  const handleGoToCart = () => {
    setMobileOpen(false);
    navigate('/cart');
  };

  const handleGoToProfile = () => {
    setMobileOpen(false);
    navigate('/profile');
  };

  const handleOpenLogin = () => {
    setMobileOpen(false);
    if (onOpenLogin) onOpenLogin();
  };

  const handleOpenRegister = () => {
    setMobileOpen(false);
    if (onOpenRegister) onOpenRegister();
  };

  const handleLogoutClick = () => {
    setMobileOpen(false);
    if (onLogout) onLogout();
  };

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-[#18261f] border-b border-[#dce4dc] dark:border-[#2f4539] shadow-[0_1px_3px_rgba(0,0,0,0.06)] transition-colors duration-200">
      <div className="w-full max-w-340 mx-auto px-4 sm:px-6 relative">
        <div className="flex items-center justify-between gap-3 2xl:gap-6 min-h-21 bg-white dark:bg-[#18261f] relative z-20 transition-colors duration-200">
          <div className="shrink-0">
            <Logo
              text="FishKA"
              href="/"
              onClick={() => handleNavSelect()}
            />
          </div>

          <div className="hidden xl:flex shrink-0 items-center justify-center px-1">
            <Menu
              items={menuItems}
              variant="header"
              ariaLabel="Главная навигация"
              onNavigate={handleNavSelect}
            />
          </div>

          <div className="hidden xl:flex shrink-0 items-center justify-end gap-1.5">
            <Tooltip
              text={
                theme === 'theme-dark'
                  ? 'Включить светлую тему'
                  : 'Включить тёмную тему'
              }
              position="bottom"
            >
              <Button
                variant="icon"
                ariaLabel="Переключить тему"
                onClick={onToggleTheme}
              >
                <Icon name={theme === 'theme-dark' ? 'sun' : 'moon'} size="md" />
              </Button>
            </Tooltip>

            {currentUser ? (
              <div className="flex items-center gap-2">
                <Tooltip
                  text={`Личный кабинет: ${currentUser.name || currentUser.email}`}
                  position="bottom"
                >
                  <button
                    type="button"
                    onClick={handleGoToProfile}
                    aria-label="Открыть личный кабинет"
                    className="inline-flex items-center rounded-full cursor-pointer transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e7b34c]"
                  >
                    <Avatar
                      name={currentUser.name || currentUser.email}
                      alt={`Аватар ${currentUser.name || 'пользователя'}`}
                    />
                  </button>
                </Tooltip>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[#68756c]! dark:text-[#dce8e0]! hover:text-[#ef4444]!"
                  onClick={handleLogoutClick}
                >
                  Выйти
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="sm" onClick={handleOpenLogin}>
                  <Icon name="login" size="md" />
                  Войти
                </Button>
                <Button variant="subtle" size="sm" onClick={handleOpenRegister}>
                  <Icon name="register" size="md" />
                  Регистрация
                </Button>
              </div>
            )}

            <Tooltip text="Перейти в избранное" position="bottom" subtle>
              <Button
                variant="subtle"
                size="sm"
                ariaLabel="Перейти в избранное"
                onClick={handleGoToFavorites}
                className="px-2.5! py-[0.45rem]! gap-1.5"
              >
                <Icon
                  name={favoritesCount > 0 ? 'heart-filled' : 'heart'}
                  size="md"
                  className={favoritesCount > 0 ? 'text-[#ef4444]' : ''}
                />
                <span
                  className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-xs font-extrabold transition-colors duration-200 ${
                    favoritesCount > 0
                      ? 'bg-[#174d3b] text-white dark:bg-[#e7b34c] dark:text-[#111a15]'
                      : 'bg-[#174d3b]/10 text-[#68756c] dark:bg-white/12 dark:text-[#dce8e0]'
                  }`.trim()}
                >
                  {favoritesCount}
                </span>
              </Button>
            </Tooltip>

            <Tooltip text="Перейти в сравнение" position="bottom" subtle>
              <Button
                variant="subtle"
                size="sm"
                ariaLabel="Перейти в сравнение"
                onClick={handleGoToCompare}
                className="px-2.5! py-[0.45rem]! gap-1.5"
              >
                <Icon name="compare" size="md" />
                <span
                  className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-xs font-extrabold transition-colors duration-200 ${
                    compareCount > 0
                      ? 'bg-[#174d3b] text-white dark:bg-[#e7b34c] dark:text-[#111a15]'
                      : 'bg-[#174d3b]/10 text-[#68756c] dark:bg-white/12 dark:text-[#dce8e0]'
                  }`.trim()}
                >
                  {compareCount}
                </span>
              </Button>
            </Tooltip>

            <Button
              variant="primary"
              size="sm"
              className="ml-0.5 2xl:px-4! 2xl:py-[0.55rem]! 2xl:text-[0.9375rem]!"
              onClick={handleGoToCart}
            >
              <Icon name="cart" size="md" />
              <span>Корзина</span>
              <span className="inline-flex items-center justify-center min-w-5.5 h-5.5 px-[0.4rem] rounded-full bg-[#e7b34c] text-[#202923] dark:text-[#111a15] text-[0.8125rem] font-extrabold tabular-nums">
                {cartCount}
              </span>
            </Button>
          </div>

          <div className="flex xl:hidden items-center gap-2">
            <Button
              variant="icon"
              size="sm"
              ariaLabel="Переключить тему"
              onClick={onToggleTheme}
            >
              <Icon name={theme === 'theme-dark' ? 'sun' : 'moon'} size="md" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              ariaLabel={mobileOpen ? 'Закрыть меню' : 'Открыть меню'}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              <Icon name={mobileOpen ? 'close' : 'burger'} size="lg" />
            </Button>
          </div>
        </div>

        <div
          className={`xl:hidden absolute top-full left-0 w-full bg-white dark:bg-[#18261f] border-b border-[#dce4dc] dark:border-[#2f4539] shadow-[0_12px_35px_rgba(0,0,0,0.14)] transition-all duration-300 z-10 ${
            mobileOpen
              ? 'translate-y-0 opacity-100 pointer-events-auto'
              : 'translate-y-[-150%] opacity-0 pointer-events-none'
          }`.trim()}
        >
          <div className="p-4">
            <Menu
              items={menuItems}
              variant="mobile"
              ariaLabel="Мобильная навигация"
              onNavigate={handleNavSelect}
            />

            <div className="h-px bg-[#dce4dc] dark:bg-[#2f4539] my-3" />

            <div className="flex flex-col gap-2.5 pb-2">
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  variant="subtle"
                  fullWidth
                  onClick={handleGoToFavorites}
                >
                  <Icon
                    name={favoritesCount > 0 ? 'heart-filled' : 'heart'}
                    size="md"
                    className={favoritesCount > 0 ? 'text-[#ef4444]' : ''}
                  />
                  Избранное
                  <span className="inline-flex items-center justify-center min-w-5 h-5 px-[0.4rem] rounded-full bg-[#174d3b]/12 dark:bg-white/15 text-[#174d3b] dark:text-[#e7b34c] text-xs font-extrabold">
                    {favoritesCount}
                  </span>
                </Button>

                <Button
                  variant="subtle"
                  fullWidth
                  onClick={handleGoToCompare}
                >
                  <Icon name="compare" size="md" />
                  Сравнение
                  <span className="inline-flex items-center justify-center min-w-5 h-5 px-[0.4rem] rounded-full bg-[#174d3b]/12 dark:bg-white/15 text-[#174d3b] dark:text-[#e7b34c] text-xs font-extrabold">
                    {compareCount}
                  </span>
                </Button>
              </div>

              <Button
                variant="primary"
                fullWidth
                onClick={handleGoToCart}
              >
                <Icon name="cart" size="md" />
                <span>Корзина</span>
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-[0.4rem] rounded-full bg-[#e7b34c] text-[#202923] dark:text-[#111a15] text-xs font-extrabold tabular-nums">
                  {cartCount}
                </span>
              </Button>

              {currentUser ? (
                <div className="flex flex-col items-center gap-2 pt-2 border-t border-[#dce4dc] dark:border-[#2f4539]">
                  <button
                    type="button"
                    onClick={handleGoToProfile}
                    className="flex flex-col items-center gap-1.5 cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e7b34c] rounded-lg px-3 py-1"
                  >
                    <Avatar
                      name={currentUser.name || currentUser.email}
                      size="md"
                    />
                    <span className="text-sm font-bold text-[#202923] dark:text-white group-hover:text-[#174d3b] dark:group-hover:text-[#e7b34c]">
                      {currentUser.name || currentUser.email}
                    </span>
                    <span className="text-xs font-semibold text-[#68756c] dark:text-[#a8b8ae]">
                      Перейти в личный кабинет
                    </span>
                  </button>
                  <Button
                    variant="ghost"
                    className="text-[#68756c]! dark:text-[#dce8e0]! hover:text-[#ef4444]!"
                    onClick={handleLogoutClick}
                  >
                    Выйти из аккаунта
                  </Button>
                </div>
              ) : (
                <div className="flex justify-center gap-4 mt-1">
                  <Button variant="ghost" onClick={handleOpenLogin}>
                    <Icon name="login" size="md" />
                    Войти
                  </Button>
                  <Button variant="ghost" onClick={handleOpenRegister}>
                    <Icon name="register" size="md" />
                    Регистрация
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
