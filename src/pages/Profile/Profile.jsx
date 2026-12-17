import { useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router';
import Section from '../../components/Section/Section';
import Button from '../../components/Button/Button';
import Icon from '../../components/Icon/Icon';

const DELIVERY_LABELS = {
  pickup: 'Самовывоз (Гродно, ул. Пушкина, 67)',
  courier: 'Курьером по Гродно',
  evropost: 'Европочта по РБ',
  belpost: 'Белпочта по РБ',
};

const PAYMENT_LABELS = {
  'cash-card': 'Наличными или картой при получении',
  erip: 'Через систему «Расчёт» (ЕРИП)',
  'online-card': 'Банковской картой онлайн',
};

const FISHING_INTERESTS = [
  'Спиннинг и джиг',
  'Фидерная ловля',
  'Поплавочная снасть',
  'Карпфишинг',
  'Зимняя рыбалка',
  'Туризм и экипировка',
];

const NAV_TABS = [
  { id: 'account', label: 'Личные данные', icon: 'user' },
  { id: 'orders', label: 'История заказов', icon: 'package' },
  { id: 'addresses', label: 'Адреса и доставка', icon: 'map-pin' },
  { id: 'preferences', label: 'Уведомления и интересы', icon: 'bell' },
];

const PROFILE_INPUT_CLASS =
  'w-full py-2.5 px-3.5 rounded-lg border border-[#dce4dc] dark:border-[#3d5a4a] bg-white dark:bg-[#111a15] text-[#202923] dark:text-white placeholder:text-[#68756c]/70 dark:placeholder:text-[#9cb3a4]/70 text-sm font-semibold focus:outline-none focus:border-[#174d3b] focus:ring-2 focus:ring-[#174d3b]/25 dark:focus:border-[#e7b34c] dark:focus:ring-[#e7b34c]/30';

function PasswordInput({
  id,
  name,
  label,
  value,
  onChange,
  show,
  onToggleShow,
  placeholder,
  autoComplete,
  hasError = false,
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-bold text-[#202923] dark:text-white"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          maxLength={22}
          className={`${PROFILE_INPUT_CLASS} pr-11 ${
            hasError ? 'border-[#ff6b5b]! focus:ring-[#ff6b5b]/25!' : ''
          }`.trim()}
        />
        <button
          type="button"
          onClick={onToggleShow}
          aria-label={show ? 'Скрыть пароль' : 'Показать пароль'}
          className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-0 p-0 text-[#68756c] dark:text-[#dce8e0] cursor-pointer inline-flex transition-colors duration-200 hover:text-[#202923] dark:hover:text-white"
        >
          <Icon name={show ? 'eye' : 'eye-off'} size="md" />
        </button>
      </div>
    </div>
  );
}

function ProfileContent({
  currentUser,
  orders = [],
  onUpdateProfile,
  onAddToCart,
  onOpenLogin,
  onOpenRegister,
  onNotify,
}) {

  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('account');

  const [nameInput, setNameInput] = useState(currentUser?.name || '');
  const [phoneInput, setPhoneInput] = useState(currentUser?.phone || '');
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [pwdError, setPwdError] = useState('');
  const [pwdErrorField, setPwdErrorField] = useState('');

  const [newAddrLabel, setNewAddrLabel] = useState('');
  const [newAddrText, setNewAddrText] = useState('');

  const userOrders = useMemo(() => {
    if (!currentUser) return [];
    return orders.filter(
      (order) =>
        !order.userEmail ||
        order.userEmail.toLowerCase() === currentUser.email.toLowerCase()
    );
  }, [orders, currentUser]);

  if (!currentUser) {
    return (
      <Section id="profile">
        <div className="max-w-lg mx-auto bg-white dark:bg-[#18261f] border border-[#dce4dc] dark:border-[#2f4539] rounded-xl p-8 text-center">
          <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[#174d3b]/10 dark:bg-[#e7b34c]/12 flex items-center justify-center text-[#174d3b] dark:text-[#e7b34c]">
            <Icon name="user" size="lg" />
          </div>
          <h1 className="m-0 mb-2 text-2xl font-extrabold text-[#202923] dark:text-white">
            Личный кабинет
          </h1>
          <p className="m-0 mb-6 text-sm text-[#68756c] dark:text-[#a8b8ae] leading-relaxed">
            Войдите или создайте аккаунт, чтобы отслеживать историю заказов,
            сохранять адреса для быстрого оформления и управлять уведомлениями.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="primary" onClick={onOpenLogin}>
              Войти в аккаунт
            </Button>
            <Button variant="outline" onClick={onOpenRegister}>
              Регистрация
            </Button>
          </div>
        </div>
      </Section>
    );
  }

  const savedAddresses = Array.isArray(currentUser.addresses)
    ? currentUser.addresses
    : [];
  const defaultDelivery = currentUser.defaultDelivery || 'pickup';
  const defaultPayment = currentUser.defaultPayment || 'cash-card';
  const interests = Array.isArray(currentUser.interests)
    ? currentUser.interests
    : [];
  const newsletterEnabled = Boolean(currentUser.newsletter);

  const handleSaveAccount = (e) => {
    e.preventDefault();
    const cleanName = nameInput.trim();
    if (!cleanName) {
      onNotify('Укажите ваше имя.');
      return;
    }
    onUpdateProfile({
      name: cleanName,
      phone: phoneInput.trim(),
    });
    onNotify('Личные данные сохранены.', '✅');
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setPwdError('');
    setPwdErrorField('');

    if (currentUser.password) {
      if (!currentPwd) {
        setPwdError('Введите текущий пароль.');
        setPwdErrorField('current');
        return;
      }
      if (currentPwd.length < 6 || currentPwd.length > 22) {
        setPwdError('Пароль должен содержать от 6 до 22 символов!');
        setPwdErrorField('current');
        return;
      }
      if (currentPwd !== currentUser.password) {
        setPwdError('Текущий пароль указан неверно.');
        setPwdErrorField('current');
        return;
      }
    }

    if (newPwd.length < 6 || newPwd.length > 22) {
      setPwdError('Новый пароль должен содержать от 6 до 22 символов!');
      setPwdErrorField('new');
      return;
    }

    if (currentUser.password && newPwd === currentUser.password) {
      setPwdError('Новый пароль должен отличаться от текущего.');
      setPwdErrorField('new');
      return;
    }

    if (newPwd !== confirmPwd) {
      setPwdError('Введённые пароли не совпадают!');
      setPwdErrorField('confirm');
      return;
    }

    onUpdateProfile({ password: newPwd });
    setCurrentPwd('');
    setNewPwd('');
    setConfirmPwd('');
    setShowCurrentPwd(false);
    setShowNewPwd(false);
    setShowConfirmPwd(false);
    onNotify('Пароль успешно обновлён.', '✅');
  };

  const handleRepeatOrder = (order) => {
    if (!Array.isArray(order.items) || order.items.length === 0) return;
    order.items.forEach((item) => {
      const qty = Math.max(1, Number(item.qty) || 1);
      for (let i = 0; i < qty; i += 1) {
        onAddToCart({
          id: item.id,
          title: item.title,
          price: Number(item.price),
          img: item.img || '/images/categories/rods.jpg',
          stock: true,
        });
      }
    });
    onNotify(`Позиции из заказа ${order.id} добавлены в корзину.`, '🛒');
    navigate('/cart');
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    const text = newAddrText.trim();
    if (text.length < 5) {
      onNotify('Укажите полный адрес доставки или номер отделения почты.');
      return;
    }
    const label = newAddrLabel.trim() || `Адрес ${savedAddresses.length + 1}`;
    const nextAddress = {
      id: `addr-${Date.now()}`,
      label,
      text,
      isDefault: savedAddresses.length === 0,
    };
    onUpdateProfile({
      addresses: [...savedAddresses, nextAddress],
    });
    setNewAddrLabel('');
    setNewAddrText('');
    onNotify('Адрес добавлен.', '✅');
  };

  const handleSetDefaultAddress = (addrId) => {
    const updated = savedAddresses.map((a) => ({
      ...a,
      isDefault: a.id === addrId,
    }));
    onUpdateProfile({ addresses: updated });
    onNotify('Основной адрес обновлён.', '✅');
  };

  const handleDeleteAddress = (addrId) => {
    const remaining = savedAddresses.filter((a) => a.id !== addrId);
    if (
      remaining.length > 0 &&
      !remaining.some((a) => a.isDefault)
    ) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }
    onUpdateProfile({ addresses: remaining });
  };

  const handleToggleInterest = (topic) => {
    const exists = interests.includes(topic);
    const updated = exists
      ? interests.filter((t) => t !== topic)
      : [...interests, topic];
    onUpdateProfile({ interests: updated });
  };

  return (
    <Section id="profile">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 mb-6 border-b border-[#dce4dc] dark:border-[#2f4539]">
        <div>
          <h1 className="m-0 text-[1.75rem] lg:text-[2rem] font-extrabold text-[#202923] dark:text-white tracking-[-0.02em]">
            Личный кабинет
          </h1>
          <p className="mt-1 mb-0 text-sm text-[#68756c] dark:text-[#a8b8ae]">
            {currentUser.name} · {currentUser.email}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            variant="subtle"
            size="sm"
            onClick={() => navigate('/favorites')}
          >
            Избранное
          </Button>
          <Button
            variant="subtle"
            size="sm"
            onClick={() => navigate('/catalog')}
          >
            В каталог
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6 items-start">
        <nav
          aria-label="Разделы профиля"
          className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0"
        >
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-bold whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#174d3b] text-white dark:bg-[#e7b34c] dark:text-[#111a15]'
                    : 'text-[#445249] dark:text-[#dce8e0] hover:bg-[#f0f4f0] dark:hover:bg-[#1e2f26]'
                }`.trim()}
              >
                <span className="flex items-center gap-2.5">
                  <Icon name={tab.icon} size="md" />
                  {tab.label}
                </span>
                {tab.id === 'orders' && userOrders.length > 0 && (
                  <span
                    className={`text-xs font-extrabold px-1.5 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-white/20 text-white dark:bg-[#111a15]/15 dark:text-[#111a15]'
                        : 'bg-[#174d3b]/10 text-[#174d3b] dark:bg-white/10 dark:text-[#e7b34c]'
                    }`.trim()}
                  >
                    {userOrders.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="bg-white dark:bg-[#18261f] border border-[#dce4dc] dark:border-[#2f4539] rounded-xl p-6 sm:p-7">
          {activeTab === 'account' && (
            <div className="flex flex-col gap-8">
              <form onSubmit={handleSaveAccount} className="max-w-lg">
                <h2 className="m-0 mb-1 text-lg font-extrabold text-[#202923] dark:text-white">
                  Контактные данные
                </h2>
                <p className="m-0 mb-5 text-sm text-[#68756c] dark:text-[#a8b8ae]">
                  Используются для автоматического заполнения при оформлении
                  заказа.
                </p>

                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="profile-name"
                      className="text-sm font-bold text-[#202923] dark:text-white"
                    >
                      Имя
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      required
                      className={PROFILE_INPUT_CLASS}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="profile-email"
                      className="text-sm font-bold text-[#202923] dark:text-white"
                    >
                      E-mail
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      value={currentUser.email}
                      disabled
                      className="w-full py-2.5 px-3.5 rounded-lg border border-[#dce4dc] dark:border-[#3d5a4a] bg-[#f8faf8] dark:bg-[#14201a] text-[#68756c] dark:text-[#a8b8ae] text-sm font-semibold cursor-not-allowed"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="profile-phone"
                      className="text-sm font-bold text-[#202923] dark:text-white"
                    >
                      Контактный телефон
                    </label>
                    <input
                      id="profile-phone"
                      type="tel"
                      placeholder="+375 (44) 000-00-00"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      className={PROFILE_INPUT_CLASS}
                    />
                  </div>

                  <div className="pt-1">
                    <Button type="submit" variant="primary" size="sm">
                      Сохранить изменения
                    </Button>
                  </div>
                </div>
              </form>

              <div className="border-t border-[#dce4dc] dark:border-[#2f4539] pt-7">
                <form
                  onSubmit={handleChangePassword}
                  noValidate
                  className="max-w-lg"
                >
                  <h2 className="m-0 mb-1 text-lg font-extrabold text-[#202923] dark:text-white">
                    Безопасность и пароль
                  </h2>
                  <p className="m-0 mb-5 text-sm text-[#68756c] dark:text-[#a8b8ae]">
                    Пароль должен содержать от 6 до 22 символов.
                  </p>

                  {pwdError && (
                    <p
                      role="alert"
                      className="m-0 mb-4 px-[0.85rem] py-[0.65rem] rounded-lg bg-[#ff6b5b]/[0.14] border border-[#ff6b5b] text-[#ff6b5b] text-[0.85rem] font-bold"
                    >
                      {pwdError}
                    </p>
                  )}

                  <div className="flex flex-col gap-4">
                    {currentUser.password && (
                      <PasswordInput
                        id="profile-current-pwd"
                        name="currentPassword"
                        label="Текущий пароль"
                        value={currentPwd}
                        show={showCurrentPwd}
                        onToggleShow={() => setShowCurrentPwd((v) => !v)}
                        autoComplete="current-password"
                        hasError={pwdErrorField === 'current'}
                        onChange={(e) => {
                          setCurrentPwd(e.target.value);
                          if (pwdError) {
                            setPwdError('');
                            setPwdErrorField('');
                          }
                        }}
                      />
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <PasswordInput
                        id="profile-new-pwd"
                        name="newPassword"
                        label="Новый пароль"
                        value={newPwd}
                        show={showNewPwd}
                        onToggleShow={() => setShowNewPwd((v) => !v)}
                        placeholder="От 6 до 22 символов"
                        autoComplete="new-password"
                        hasError={pwdErrorField === 'new'}
                        onChange={(e) => {
                          setNewPwd(e.target.value);
                          if (pwdError) {
                            setPwdError('');
                            setPwdErrorField('');
                          }
                        }}
                      />

                      <PasswordInput
                        id="profile-confirm-pwd"
                        name="confirmNewPassword"
                        label="Повторите пароль"
                        value={confirmPwd}
                        show={showConfirmPwd}
                        onToggleShow={() => setShowConfirmPwd((v) => !v)}
                        placeholder="Повтор нового пароля"
                        autoComplete="new-password"
                        hasError={pwdErrorField === 'confirm'}
                        onChange={(e) => {
                          setConfirmPwd(e.target.value);
                          if (pwdError) {
                            setPwdError('');
                            setPwdErrorField('');
                          }
                        }}
                      />
                    </div>

                    <div className="pt-1">
                      <Button type="submit" variant="outline" size="sm">
                        Обновить пароль
                      </Button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div>
              <div className="mb-5">
                <h2 className="m-0 mb-1 text-lg font-extrabold text-[#202923] dark:text-white">
                  История заказов
                </h2>
                <p className="m-0 text-sm text-[#68756c] dark:text-[#a8b8ae]">
                  Оформленные заказы с возможностью быстрого повтора в корзину.
                </p>
              </div>

              {userOrders.length === 0 ? (
                <div className="py-8 border-t border-[#dce4dc] dark:border-[#2f4539]">
                  <p className="m-0 mb-4 text-sm text-[#68756c] dark:text-[#a8b8ae]">
                    У вас пока нет оформленных заказов. После подтверждения
                    покупки в корзине информация о заказе появится здесь.
                  </p>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => navigate('/catalog')}
                  >
                    Перейти к выбору снастей
                  </Button>
                </div>
              ) : (
                <div className="divide-y divide-[#dce4dc] dark:divide-[#2f4539] border-t border-[#dce4dc] dark:border-[#2f4539]">
                  {userOrders.map((order) => (
                    <div key={order.id} className="py-5 first:pt-5 last:pb-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-base font-extrabold text-[#202923] dark:text-white">
                            Заказ {order.id}
                          </span>
                          <span className="text-xs font-semibold text-[#68756c] dark:text-[#a8b8ae]">
                            от{' '}
                            {new Date(order.date).toLocaleDateString('ru-RU', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#174d3b]/10 text-[#174d3b] dark:bg-[#e7b34c]/15 dark:text-[#e7b34c]">
                          {order.status || 'Принят в обработку'}
                        </span>
                      </div>

                      <div className="text-xs text-[#68756c] dark:text-[#a8b8ae] mb-3 flex flex-wrap gap-x-4 gap-y-1">
                        <span>
                          Получение:{' '}
                          {DELIVERY_LABELS[order.deliveryType] ||
                            order.deliveryType}
                        </span>
                        {order.address && (
                          <span>Адрес: {order.address}</span>
                        )}
                      </div>

                      <ul className="m-0 mb-4 pl-4 list-disc text-sm text-[#445249] dark:text-[#dce8e0] flex flex-col gap-1">
                        {(order.items || []).map((item) => (
                          <li key={item.id}>
                            <span className="font-semibold">{item.title}</span>{' '}
                            <span className="text-[#68756c] dark:text-[#a8b8ae]">
                              ‒ {item.qty} шт. × {Number(item.price).toFixed(2)}{' '}
                              BYN
                            </span>
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-sm font-extrabold text-[#202923] dark:text-white">
                          Итого:{' '}
                          <span className="text-[#174d3b] dark:text-[#e7b34c]">
                            {Number(order.total || 0).toFixed(2)} BYN
                          </span>
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRepeatOrder(order)}
                        >
                          <Icon name="rotate-ccw" size="sm" />
                          Повторить заказ
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="flex flex-col gap-7">
              <div>
                <h2 className="m-0 mb-1 text-lg font-extrabold text-[#202923] dark:text-white">
                  Способ получения и оплаты по умолчанию
                </h2>
                <p className="m-0 mb-4 text-sm text-[#68756c] dark:text-[#a8b8ae]">
                  Выбранные параметры будут автоматически подставляться при
                  оформлении в корзине.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="pref-delivery"
                      className="text-sm font-bold text-[#202923] dark:text-white"
                    >
                      Способ получения
                    </label>
                    <select
                      id="pref-delivery"
                      value={defaultDelivery}
                      onChange={(e) => {
                        onUpdateProfile({ defaultDelivery: e.target.value });
                        onNotify('Способ получения по умолчанию обновлён.', '✅');
                      }}
                      className="w-full h-10.5 px-3 rounded-lg border border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#203229] text-[#202923] dark:text-white text-sm font-semibold focus:outline-2 focus:outline-[#e7b34c]"
                    >
                      {Object.entries(DELIVERY_LABELS).map(([val, lbl]) => (
                        <option key={val} value={val}>
                          {lbl}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="pref-payment"
                      className="text-sm font-bold text-[#202923] dark:text-white"
                    >
                      Способ оплаты
                    </label>
                    <select
                      id="pref-payment"
                      value={defaultPayment}
                      onChange={(e) => {
                        onUpdateProfile({ defaultPayment: e.target.value });
                        onNotify('Способ оплаты по умолчанию обновлён.', '✅');
                      }}
                      className="w-full h-10.5 px-3 rounded-lg border border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#203229] text-[#202923] dark:text-white text-sm font-semibold focus:outline-2 focus:outline-[#e7b34c]"
                    >
                      {Object.entries(PAYMENT_LABELS).map(([val, lbl]) => (
                        <option key={val} value={val}>
                          {lbl}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#dce4dc] dark:border-[#2f4539] pt-6">
                <h2 className="m-0 mb-1 text-lg font-extrabold text-[#202923] dark:text-white">
                  Сохранённые адреса
                </h2>
                <p className="m-0 mb-4 text-sm text-[#68756c] dark:text-[#a8b8ae]">
                  Основной адрес подставляется в поле комментария и доставки при
                  заказе.
                </p>

                {savedAddresses.length > 0 ? (
                  <div className="divide-y divide-[#dce4dc] dark:divide-[#2f4539] border-t border-b border-[#dce4dc] dark:border-[#2f4539] mb-5">
                    {savedAddresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-extrabold text-[#202923] dark:text-white">
                              {addr.label}
                            </span>
                            {addr.isDefault && (
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#174d3b]/10 text-[#174d3b] dark:bg-[#e7b34c]/15 dark:text-[#e7b34c]">
                                Основной
                              </span>
                            )}
                          </div>
                          <p className="m-0 mt-0.5 text-sm text-[#68756c] dark:text-[#a8b8ae]">
                            {addr.text}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          {!addr.isDefault && (
                            <Button
                              variant="subtle"
                              size="sm"
                              onClick={() => handleSetDefaultAddress(addr.id)}
                            >
                              Сделать основным
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            ariaLabel={`Удалить адрес ${addr.label}`}
                            onClick={() => handleDeleteAddress(addr.id)}
                          >
                            <Icon name="trash" size="sm" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="m-0 mb-5 text-sm text-[#68756c] dark:text-[#a8b8ae]">
                    Сохранённых адресов пока нет.
                  </p>
                )}

                <form
                  onSubmit={handleAddAddress}
                  className="max-w-xl flex flex-col gap-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-3">
                    <input
                      type="text"
                      placeholder="Название (Дом, ОПС...)"
                      value={newAddrLabel}
                      onChange={(e) => setNewAddrLabel(e.target.value)}
                      className="w-full py-2 px-3 rounded-lg border border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#203229] text-[#202923] dark:text-white text-sm font-semibold focus:outline-2 focus:outline-[#e7b34c]"
                    />
                    <input
                      type="text"
                      placeholder="Город, улица, дом, квартира или отделение почты"
                      value={newAddrText}
                      onChange={(e) => setNewAddrText(e.target.value)}
                      required
                      className="w-full py-2 px-3 rounded-lg border border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#203229] text-[#202923] dark:text-white text-sm font-semibold focus:outline-2 focus:outline-[#e7b34c]"
                    />
                  </div>
                  <div>
                    <Button type="submit" variant="primary" size="sm">
                      Добавить адрес
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="flex flex-col gap-7 max-w-xl">
              <div>
                <h2 className="m-0 mb-1 text-lg font-extrabold text-[#202923] dark:text-white">
                  Рассылки и оповещения
                </h2>
                <p className="m-0 mb-4 text-sm text-[#68756c] dark:text-[#a8b8ae]">
                  Получайте информацию о поступлении сезонных снастей без спама.
                </p>

                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={newsletterEnabled}
                    onChange={(e) => {
                      onUpdateProfile({ newsletter: e.target.checked });
                      onNotify(
                        e.target.checked
                          ? 'Уведомления о поступлениях включены.'
                          : 'Уведомления отключены.',
                        '✅'
                      );
                    }}
                    className="mt-1 w-4 h-4 accent-[#174d3b] dark:accent-[#e7b34c] cursor-pointer"
                  />
                  <span className="text-sm text-[#202923] dark:text-white leading-relaxed">
                    Сообщать на <strong>{currentUser.email}</strong> о новых
                    поступлениях брендов, сезонных распродажах и наличии товаров
                    под заказ.
                  </span>
                </label>
              </div>

              <div className="border-t border-[#dce4dc] dark:border-[#2f4539] pt-6">
                <h2 className="m-0 mb-1 text-lg font-extrabold text-[#202923] dark:text-white">
                  Предпочтения в рыбалке
                </h2>
                <p className="m-0 mb-4 text-sm text-[#68756c] dark:text-[#a8b8ae]">
                  Помогает консультантам подбирать актуальные новинки при
                  подтверждении заказа.
                </p>

                <div className="flex flex-wrap gap-2">
                  {FISHING_INTERESTS.map((topic) => {
                    const active = interests.includes(topic);
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => handleToggleInterest(topic)}
                        className={`px-3.5 py-2 rounded-lg text-sm font-bold border cursor-pointer transition-colors duration-150 ${
                          active
                            ? 'bg-[#174d3b] border-[#174d3b] text-white dark:bg-[#e7b34c] dark:border-[#e7b34c] dark:text-[#111a15]'
                            : 'bg-[#f8faf8] dark:bg-[#203229] border-[#dce4dc] dark:border-[#2f4539] text-[#445249] dark:text-[#dce8e0] hover:border-[#174d3b] dark:hover:border-[#e7b34c]'
                        }`.trim()}
                      >
                        {topic}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}

export function Profile() {
  const outletContext = useOutletContext() || {};
  const userKey = outletContext.currentUser?.email || 'guest';
  const sessionKey = `${userKey}-${outletContext.authSessionVersion || 0}`;

  return <ProfileContent key={sessionKey} {...outletContext} />;
}

export default Profile;
