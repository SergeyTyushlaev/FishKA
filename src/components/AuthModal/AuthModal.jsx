import { useEffect, useState } from 'react';
import Title from '../Title/Title';
import Button from '../Button/Button';
import Icon from '../Icon/Icon';

const INPUT_CLASS =
  'w-full px-[0.9rem] py-3 border border-[#dce4dc] dark:border-[#3d5a4a] rounded-lg bg-white dark:bg-[#111a15] text-[#202923] dark:text-white text-base focus:outline-none focus:border-[#174d3b] focus:ring-2 focus:ring-[#174d3b]/25 dark:focus:border-[#e7b34c] dark:focus:ring-[#e7b34c]/30';

function AuthModalContent({
  mode,
  onSwitchMode,
  onClose,
  onLoginSuccess,
  onNotify,
}) {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPasswordConfirm, setRegPasswordConfirm] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);
  const [showRegPassConfirm, setShowRegPassConfirm] = useState(false);

  const [formError, setFormError] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const email = loginEmail.trim().toLowerCase();
    if (loginPassword.length < 6 || loginPassword.length > 22) {
      setFormError('Пароль должен содержать от 6 до 22 символов!');
      return;
    }
    const users = JSON.parse(localStorage.getItem('fishka_users') || '[]');
    const user = users.find((u) => u.email === email && u.password === loginPassword);
    if (!user) {
      setFormError('Пользователь не найден или введён неверный пароль.');
      return;
    }
    localStorage.setItem('fishka_logged_in', email);
    onLoginSuccess(user);
    onClose();
    if (onNotify) onNotify(`С возвращением, ${user.name}!`, '👋');
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    const name = regName.trim();
    const email = regEmail.trim().toLowerCase();
    if (!name) {
      setFormError('Укажите ваше имя.');
      return;
    }
    if (regPassword.length < 6 || regPassword.length > 22) {
      setFormError('Пароль должен содержать от 6 до 22 символов!');
      return;
    }
    if (regPassword !== regPasswordConfirm) {
      setFormError('Введённые пароли не совпадают!');
      return;
    }
    const users = JSON.parse(localStorage.getItem('fishka_users') || '[]');
    if (users.find((u) => u.email === email)) {
      setFormError('Пользователь с таким e-mail уже зарегистрирован!');
      return;
    }
    const newUser = {
      name,
      email,
      password: regPassword,
      phone: '',
      addresses: [],
      defaultDelivery: 'pickup',
      defaultPayment: 'cash-card',
      newsletter: false,
      interests: [],
    };
    users.push(newUser);
    localStorage.setItem('fishka_users', JSON.stringify(users));
    localStorage.setItem('fishka_logged_in', email);
    onLoginSuccess(newUser);
    onClose();
    if (onNotify) {
      onNotify(
        `Отлично, ${name}! Регистрация прошла успешно. Вы вошли в аккаунт.`,
        '✅'
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center p-5"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="absolute inset-0 bg-[#0c1a14]/75 backdrop-blur-xs cursor-pointer"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-100 bg-white dark:bg-[#1b2b23] border border-[#dce4dc] dark:border-[#2f4539] rounded-2xl shadow-[0_25px_50px_rgba(0,0,0,0.25)] p-6 sm:p-8">
        <button
          type="button"
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full border border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#1b2b23] text-[#202923] dark:text-white text-base font-bold inline-flex items-center justify-center cursor-pointer transition-colors duration-200 hover:bg-[#174d3b] hover:border-[#174d3b] hover:text-white"
          onClick={onClose}
          aria-label="Закрыть окно"
        >
          ✕
        </button>

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit}>
            <Title level={2} size="h2" align="center" className="mb-6">
              Вход в кабинет
            </Title>
            {formError && (
              <p className="m-0 mb-4 px-[0.85rem] py-[0.65rem] rounded-lg bg-[#ff6b5b]/[0.14] border border-[#ff6b5b] text-[#ff6b5b] text-[0.85rem] font-bold text-center">
                {formError}
              </p>
            )}
            <div className="grid gap-4">
              <div>
                <label
                  className="block font-bold text-sm text-[#202923] dark:text-white mb-[0.35rem]"
                  htmlFor="login-email"
                >
                  E-mail
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label
                  className="block font-bold text-sm text-[#202923] dark:text-white mb-[0.35rem]"
                  htmlFor="login-password"
                >
                  Пароль
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showLoginPass ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className={`${INPUT_CLASS} pr-11`}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-0 p-0 text-[#68756c] dark:text-[#dce8e0] cursor-pointer inline-flex transition-colors duration-200 hover:text-[#202923] dark:hover:text-white"
                    aria-label="Показать пароль"
                    onClick={() => setShowLoginPass((v) => !v)}
                  >
                    <Icon name={showLoginPass ? 'eye' : 'eye-off'} size="md" />
                  </button>
                </div>
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth>
                Войти
              </Button>

              {onSwitchMode && (
                <p className="m-0 pt-1 text-center text-sm text-[#68756c] dark:text-[#dce8e0]">
                  Нет аккаунта?{' '}
                  <button
                    type="button"
                    onClick={() => onSwitchMode('register')}
                    className="bg-transparent border-0 p-0 font-bold text-[#174d3b] dark:text-[#e7b34c] hover:underline cursor-pointer"
                  >
                    Зарегистрироваться
                  </button>
                </p>
              )}
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit}>
            <Title level={2} size="h2" align="center" className="mb-6">
              Регистрация
            </Title>
            {formError && (
              <p className="m-0 mb-4 px-[0.85rem] py-[0.65rem] rounded-lg bg-[#ff6b5b]/[0.14] border border-[#ff6b5b] text-[#ff6b5b] text-[0.85rem] font-bold text-center">
                {formError}
              </p>
            )}
            <div className="grid gap-4">
              <div>
                <label
                  className="block font-bold text-sm text-[#202923] dark:text-white mb-[0.35rem]"
                  htmlFor="reg-name"
                >
                  Ваше имя
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label
                  className="block font-bold text-sm text-[#202923] dark:text-white mb-[0.35rem]"
                  htmlFor="reg-email"
                >
                  E-mail
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label
                  className="block font-bold text-sm text-[#202923] dark:text-white mb-[0.35rem]"
                  htmlFor="reg-password"
                >
                  Пароль
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showRegPass ? 'text' : 'password'}
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className={`${INPUT_CLASS} pr-11`}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-0 p-0 text-[#68756c] dark:text-[#dce8e0] cursor-pointer inline-flex transition-colors duration-200 hover:text-[#202923] dark:hover:text-white"
                    aria-label="Показать пароль"
                    onClick={() => setShowRegPass((v) => !v)}
                  >
                    <Icon name={showRegPass ? 'eye' : 'eye-off'} size="md" />
                  </button>
                </div>
              </div>

              <div>
                <label
                  className="block font-bold text-sm text-[#202923] dark:text-white mb-[0.35rem]"
                  htmlFor="reg-password-confirm"
                >
                  Повторите пароль
                </label>
                <div className="relative">
                  <input
                    id="reg-password-confirm"
                    type={showRegPassConfirm ? 'text' : 'password'}
                    required
                    value={regPasswordConfirm}
                    onChange={(e) => setRegPasswordConfirm(e.target.value)}
                    className={`${INPUT_CLASS} pr-11`}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-0 p-0 text-[#68756c] dark:text-[#dce8e0] cursor-pointer inline-flex transition-colors duration-200 hover:text-[#202923] dark:hover:text-white"
                    aria-label="Показать пароль"
                    onClick={() => setShowRegPassConfirm((v) => !v)}
                  >
                    <Icon name={showRegPassConfirm ? 'eye' : 'eye-off'} size="md" />
                  </button>
                </div>
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth>
                Зарегистрироваться
              </Button>

              {onSwitchMode && (
                <p className="m-0 pt-1 text-center text-sm text-[#68756c] dark:text-[#dce8e0]">
                  Уже есть аккаунт?{' '}
                  <button
                    type="button"
                    onClick={() => onSwitchMode('login')}
                    className="bg-transparent border-0 p-0 font-bold text-[#174d3b] dark:text-[#e7b34c] hover:underline cursor-pointer"
                  >
                    Войти
                  </button>
                </p>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export function AuthModal({
  isOpen,
  mode = 'login',
  onSwitchMode,
  onClose,
  onLoginSuccess,
  onNotify,
}) {
  if (!isOpen) return null;

  return (
    <AuthModalContent
      key={mode}
      mode={mode}
      onSwitchMode={onSwitchMode}
      onClose={onClose}
      onLoginSuccess={onLoginSuccess}
      onNotify={onNotify}
    />
  );
}

export default AuthModal;
