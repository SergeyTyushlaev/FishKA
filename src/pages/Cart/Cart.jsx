import { useEffect, useRef, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router';
import Section from '../../components/Section/Section';
import Title from '../../components/Title/Title';
import Text from '../../components/Text/Text';
import Image from '../../components/Image/Image';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import Icon from '../../components/Icon/Icon';
import ProductModal from '../../components/ProductModal/ProductModal';

function validateBelarusPhone(rawPhone) {
  const digits = rawPhone.replace(/\D/g, '');
  return (
    /^375(25|29|33|44)\d{7}$/.test(digits) ||
    /^80(25|29|33|44)\d{7}$/.test(digits)
  );
}

const INPUT_CLASS =
  'w-full px-[0.9rem] py-3 border border-[#dce4dc] dark:border-[#3d5a4a] rounded-lg bg-white dark:bg-[#111a15] text-[#202923] dark:text-white placeholder:text-[#68756c] dark:placeholder:text-[#dce8e0] text-[0.9375rem] focus:outline-none focus:border-[#174d3b] focus:ring-2 focus:ring-[#174d3b]/25 dark:focus:border-[#e7b34c]';

export function Cart() {
  const navigate = useNavigate();
  const {
    cart = [],
    compareItems = [],
    favorites = [],
    currentUser = null,
    onAddToCart,
    onIncrementCart,
    onDecrementCart,
    onRemoveFromCart,
    onClearCart,
    onToggleCompare,
    onToggleFavorite,
    onViewProduct,
    onRecordOrder,
    onRequireAuth,
    onNotify,
  } = useOutletContext() || {};

  const [modalProduct, setModalProduct] = useState(null);
  const productsCacheRef = useRef(null);
  const selectGuardLockRef = useRef(false);

  useEffect(() => {
    if (cart.length === 0 || productsCacheRef.current) return undefined;
    let active = true;
    fetch('/products.json')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) {
          productsCacheRef.current = data;
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [cart.length]);

  const handleOpenProductModal = async (cartItem) => {
    let list = productsCacheRef.current;
    if (!list) {
      try {
        const res = await fetch('/products.json');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            list = data;
            productsCacheRef.current = data;
          }
        }
      } catch {
        list = null;
      }
    }

    const fullProduct = list?.find(
      (p) => String(p.id) === String(cartItem.id)
    );

    setModalProduct(
      fullProduct || {
        ...cartItem,
        category: 'Товар из корзины',
        stock: cartItem.inStock !== false,
        shortDesc: '',
        fullDesc: '',
      }
    );
  };

  const userKey = currentUser?.email || '';
  const defaultAddressText =
    currentUser?.addresses?.find((a) => a.isDefault)?.text ||
    currentUser?.addresses?.[0]?.text ||
    '';

  const [customerName, setCustomerName] = useState(
    () => currentUser?.name || ''
  );
  const [customerPhone, setCustomerPhone] = useState(
    () => currentUser?.phone || ''
  );
  const [phoneError, setPhoneError] = useState('');
  const [deliveryType, setDeliveryType] = useState(
    () => currentUser?.defaultDelivery || 'pickup'
  );
  const [paymentType, setPaymentType] = useState(
    () => currentUser?.defaultPayment || 'cash-card'
  );
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [customerComment, setCustomerComment] = useState(
    () => defaultAddressText
  );
  const [syncedUserKey, setSyncedUserKey] = useState(userKey);

  if (syncedUserKey !== userKey) {
    setSyncedUserKey(userKey);
    if (currentUser) {
      setCustomerName(currentUser.name || '');
      setCustomerPhone(currentUser.phone || '');
      setDeliveryType(currentUser.defaultDelivery || 'pickup');
      setPaymentType(currentUser.defaultPayment || 'cash-card');
      setCustomerComment(defaultAddressText);
    } else {
      setCustomerName('');
      setCustomerPhone('');
      setDeliveryType('pickup');
      setPaymentType('cash-card');
      setCustomerComment('');
    }
    setPhoneError('');
  }

  const goodsSum = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.qty,
    0
  );
  const hasPreorderItems = cart.some((item) => item.inStock === false);

  let deliveryCost = 0;
  if (goodsSum > 0 && !hasPreorderItems && deliveryType !== 'pickup') {
    deliveryCost = goodsSum >= 100 ? 0 : 7;
  }
  const finalSum = goodsSum + deliveryCost;

  const handleSelectMouseDown = (e) => {
    if (!currentUser) {
      e.preventDefault();
      e.stopPropagation();
      selectGuardLockRef.current = true;
      setTimeout(() => {
        selectGuardLockRef.current = false;
      }, 150);
      if (onRequireAuth) {
        onRequireAuth();
      }
    }
  };

  const handleSelectClick = (e) => {
    if (!currentUser) {
      e.preventDefault();
      e.stopPropagation();
      if (!selectGuardLockRef.current && onRequireAuth) {
        onRequireAuth();
      }
    }
  };

  const handleSelectKeyDown = (e) => {
    if (!currentUser && ['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      if (onRequireAuth) {
        onRequireAuth();
      }
    }
  };

  const handlePhoneChange = (e) => {
    const cleaned = e.target.value.replace(/[^\d+\s()-]/g, '');
    setCustomerPhone(cleaned);
    if (phoneError && validateBelarusPhone(cleaned)) {
      setPhoneError('');
    }
  };

  const handleCardNumberChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
    const groups = digits.match(/.{1,4}/g);
    setCardNumber(groups ? groups.join(' ') : '');
  };

  const handleCardExpiryChange = (e) => {
    let digits = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (digits.length === 1 && Number(digits) > 1) digits = '0' + digits;
    if (digits.length >= 2) {
      let month = Number(digits.slice(0, 2));
      if (month === 0) month = 1;
      if (month > 12) month = 12;
      const monthStr = String(month).padStart(2, '0');
      const yearStr = digits.slice(2);
      if (
        digits.length === 2 &&
        e.nativeEvent?.inputType === 'deleteContentBackward'
      ) {
        setCardExpiry(monthStr);
      } else {
        setCardExpiry(`${monthStr}/${yearStr}`);
      }
    } else {
      setCardExpiry(digits);
    }
  };

  const handleCardCvvChange = (e) => {
    setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 3));
  };

  const handleOrderSubmit = (e) => {
    e.preventDefault();
    if (!currentUser) {
      if (onRequireAuth) onRequireAuth();
      return;
    }
    if (cart.length === 0) {
      if (onNotify) onNotify('Сначала добавьте хотя бы один товар в корзину!', '⚠️');
      return;
    }
    const trimmedPhone = customerPhone.trim();
    if (!validateBelarusPhone(trimmedPhone)) {
      setPhoneError('Введите корректный номер РБ: +375 (29/33/44/25) XXX-XX-XX');
      return;
    }
    setPhoneError('');

    if (paymentType === 'online-card') {
      if (cardNumber.replace(/\D/g, '').length !== 16) {
        if (onNotify) onNotify('Введите полный 16-значный номер банковской карты.', '💳');
        return;
      }
      if (cardExpiry.replace(/\D/g, '').length !== 4) {
        if (onNotify) onNotify('Введите срок действия карты в формате ММ/ГГ.', '💳');
        return;
      }
      if (cardCvv.replace(/\D/g, '').length !== 3) {
        if (onNotify) onNotify('Введите 3-значный код CVV / CVC.', '💳');
        return;
      }
    }

    const name = customerName.trim();
    if (onRecordOrder) {
      onRecordOrder({
        customerName: name,
        phone: trimmedPhone,
        deliveryType,
        paymentType,
        address: customerComment.trim(),
        items: cart,
        deliveryFee: deliveryCost,
        total: finalSum,
      });
    }

    if (onNotify) {
      if (hasPreorderItems) {
        onNotify(
          `Спасибо, ${name}! Заявка на предзаказ принята. Менеджер позвонит на ${trimmedPhone}.`,
          '✅'
        );
      } else {
        onNotify(
          `Спасибо за заказ, ${name}! Менеджер свяжется по номеру ${trimmedPhone} в течение 30 минут.`,
          '✅'
        );
      }
    }

    onClearCart();
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    if (!currentUser) {
      setCustomerName('');
      setCustomerPhone('');
      setCustomerComment('');
    }
  };

  let deliveryText = '0 BYN';
  if (goodsSum > 0) {
    if (hasPreorderItems) deliveryText = 'Уточнит менеджер';
    else if (deliveryCost === 0) deliveryText = 'Бесплатно (0 BYN)';
    else deliveryText = `${deliveryCost.toFixed(2)} BYN`;
  }

  let freeNoteText = 'Бесплатная доставка по Гродно и почтой по РБ от 100 BYN';
  let freeNoteActive = false;
  if (hasPreorderItems) {
    freeNoteText =
      'В корзине есть товар «Под заказ». Менеджер согласует сроки поступления.';
    freeNoteActive = true;
  } else if (deliveryType === 'pickup') {
    freeNoteText =
      'Самовывоз из магазина в Гродно (ул. Пушкина, 67) всегда бесплатный при любой сумме заказа.';
    freeNoteActive = true;
  } else if (goodsSum >= 100) {
    freeNoteText =
      'Заказ от 100 BYN — доставка курьером или почтой бесплатно.';
    freeNoteActive = true;
  } else if (goodsSum > 0) {
    freeNoteText = `Добавьте товаров ещё на ${(100 - goodsSum).toFixed(
      2
    )} BYN для бесплатной доставки (+7 BYN при заказе < 100 BYN).`;
  }

  const modalCartQty = modalProduct
    ? cart.find((i) => String(i.id) === String(modalProduct.id))?.qty || 0
    : 0;
  const isModalCompared = modalProduct
    ? compareItems.some((i) => String(i.id) === String(modalProduct.id))
    : false;
  const isModalFavorite = modalProduct
    ? favorites.some((i) => String(i.id) === String(modalProduct.id))
    : false;

  return (
    <Section>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <Text variant="badge">Оформление заказа</Text>
          <Title level={1} className="mt-3">
            Корзина покупок
          </Title>
        </div>
        <Button variant="outline" onClick={() => navigate('/catalog')}>
          ← Вернуться в каталог
        </Button>
      </div>

      {cart.length === 0 ? (
        <Card variant="surface">
          <div className="p-8 sm:p-10 rounded-xl border border-[#dce4dc] dark:border-[#2f4539] bg-[#174d3b]/5 dark:bg-white/5 flex flex-col items-center text-center max-w-xl mx-auto">
            <Title level={2} size="h3" align="center" className="mb-2">
              Ваша корзина пока пуста
            </Title>
            <Text variant="muted" align="center" className="mb-5">
              Добавьте удилища, катушки или приманки из нашего каталога, чтобы
              оформить заказ или бронь самовывоза.
            </Text>
            <Button variant="primary" onClick={() => navigate('/catalog')}>
              Перейти в каталог снастей
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.65fr] gap-6 lg:gap-8 items-start">
          <div className="grid gap-6">
            <Card variant="surface">
              <div className="flex items-center justify-between gap-4 mb-5 pb-4 border-b border-[#dce4dc] dark:border-[#2f4539]">
                <Title level={2} size="h3">
                  1. Выбранные снасти
                </Title>
                <Button variant="danger" size="sm" onClick={onClearCart}>
                  <Icon name="trash" size="sm" />
                  <span>Очистить корзину</span>
                </Button>
              </div>

              <ul className="m-0 p-0 list-none grid gap-3">
                {cart.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-xl bg-white dark:bg-[#1b2b23] border border-[#dce4dc] dark:border-[#2f4539] shadow-[0_1px_3px_rgba(0,0,0,0.06)]"
                  >
                    <div className="grid gap-1 text-sm">
                      <button
                        type="button"
                        onClick={() => handleOpenProductModal(item)}
                        className="bg-transparent border-0 p-0 text-left text-base font-bold text-[#202923] dark:text-white hover:text-[#174d3b] dark:hover:text-[#e7b34c] hover:underline cursor-pointer transition-colors duration-200 w-fit"
                      >
                        {item.title}
                      </button>
                      {item.inStock === false && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#d97706] dark:text-[#e7b34c]">
                          <Icon name="clock" size="sm" />
                          <span>Ожидается поставка (под заказ)</span>
                        </span>
                      )}
                      <span className="text-[#68756c] dark:text-[#dce8e0] tabular-nums">
                        {Number(item.price).toFixed(2)} BYN × {item.qty} шт. ={' '}
                        <b className="text-[#174d3b] dark:text-[#e7b34c]">
                          {(Number(item.price) * item.qty).toFixed(2)} BYN
                        </b>
                      </span>
                    </div>

                    <div className="flex items-center gap-2 font-bold self-end sm:self-center">
                      <button
                        type="button"
                        className="w-8 h-8 inline-flex items-center justify-center rounded-lg border-2 border-[#174d3b] text-[#174d3b] hover:bg-[#174d3b] hover:text-white dark:border-[#e7b34c] dark:text-[#e7b34c] dark:hover:bg-[#e7b34c] dark:hover:text-[#111a15] bg-transparent font-bold cursor-pointer transition-colors duration-200"
                        onClick={() => onDecrementCart(item.id)}
                        aria-label="Уменьшить количество"
                      >
                        −
                      </button>
                      <span className="min-w-6 text-center">{item.qty}</span>
                      <button
                        type="button"
                        className="w-8 h-8 inline-flex items-center justify-center rounded-lg border-2 border-[#174d3b] text-[#174d3b] hover:bg-[#174d3b] hover:text-white dark:border-[#e7b34c] dark:text-[#e7b34c] dark:hover:bg-[#e7b34c] dark:hover:text-[#111a15] bg-transparent font-bold cursor-pointer transition-colors duration-200"
                        onClick={() => onIncrementCart(item.id)}
                        aria-label="Увеличить количество"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="ml-2 w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#dce4dc] dark:border-[#2f4539] bg-transparent text-[#68756c] dark:text-[#dce8e0] hover:border-[#ef4444] hover:text-[#ef4444] cursor-pointer transition-colors duration-200"
                        onClick={() => onRemoveFromCart(item.id)}
                        aria-label="Удалить товар"
                      >
                        <Icon name="close" size="sm" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>

          <Card variant="surface">
            <Title level={2} size="h3" className="mb-2">
              2. Данные получателя и способ оплаты
            </Title>
            <Text variant="muted" className="text-sm! mb-6">
              Заполните контактные данные ‒ менеджер свяжется с вами в течение 30 минут для подтверждения брони и доставки.
            </Text>

            <form className="grid gap-5" onSubmit={handleOrderSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="grid gap-[0.4rem]">
                  <label
                    htmlFor="order-name"
                    className="font-bold text-sm text-[#202923] dark:text-white"
                  >
                    Ваше имя *
                  </label>
                  <input
                    id="order-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Например, Александр"
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="grid gap-[0.4rem]">
                  <label
                    htmlFor="order-phone"
                    className="font-bold text-sm text-[#202923] dark:text-white"
                  >
                    Контактный телефон (РБ) *
                  </label>
                  <input
                    id="order-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={handlePhoneChange}
                    placeholder="+375 (44) 000-00-00"
                    className={`${INPUT_CLASS} ${
                      phoneError ? 'border-[#ef4444]!' : ''
                    }`.trim()}
                  />
                  {phoneError && (
                    <span className="text-xs font-bold text-[#ff6b5b]">
                      {phoneError}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="grid gap-[0.4rem]">
                  <label
                    htmlFor="order-delivery"
                    className="font-bold text-sm text-[#202923] dark:text-white"
                  >
                    Способ получения
                  </label>
                  <select
                    id="order-delivery"
                    value={deliveryType}
                    onChange={(e) => setDeliveryType(e.target.value)}
                    onMouseDown={handleSelectMouseDown}
                    onClick={handleSelectClick}
                    onKeyDown={handleSelectKeyDown}
                    className={`${INPUT_CLASS} h-12`}
                  >
                    <option value="pickup">
                      Самовывоз (Гродно, ул. Пушкина, 67 ‒ бесплатно)
                    </option>
                    <option value="courier">
                      Курьером по Гродно (+7 BYN, от 100 BYN ‒ бесплатно)
                    </option>
                    <option value="evropost">
                      Европочта по РБ (+7 BYN, от 100 BYN ‒ бесплатно)
                    </option>
                    <option value="belpost">
                      Белпочта по РБ (+7 BYN, от 100 BYN ‒ бесплатно)
                    </option>
                  </select>
                </div>

                <div className="grid gap-[0.4rem]">
                  <label
                    htmlFor="order-payment"
                    className="font-bold text-sm text-[#202923] dark:text-white"
                  >
                    Способ оплаты
                  </label>
                  <select
                    id="order-payment"
                    value={paymentType}
                    onChange={(e) => setPaymentType(e.target.value)}
                    onMouseDown={handleSelectMouseDown}
                    onClick={handleSelectClick}
                    onKeyDown={handleSelectKeyDown}
                    className={`${INPUT_CLASS} h-12`}
                  >
                    <option value="cash-card">
                      Наличными или картой при получении
                    </option>
                    <option value="erip">Через систему «Расчёт» (ЕРИП)</option>
                    <option value="online-card">
                      Банковской картой онлайн (Visa / MasterCard / Белкарт)
                    </option>
                  </select>
                </div>
              </div>

              {paymentType === 'online-card' && (
                <div className="p-4 rounded-xl bg-[#174d3b]/5 dark:bg-white/5 border border-[#dce4dc] dark:border-[#2f4539]">
                  <Text className="text-sm! font-bold mb-3 flex items-center gap-2">
                    <Icon
                      name="credit-card"
                      size="sm"
                      className="text-[#174d3b] dark:text-[#e7b34c]"
                    />
                    <span>Реквизиты банковской карты (демо-режим)</span>
                  </Text>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-3">
                      <label
                        htmlFor="card-number"
                        className="block text-xs font-bold text-[#68756c] dark:text-[#dce8e0] mb-1"
                      >
                        Номер карты
                      </label>
                      <input
                        id="card-number"
                        type="text"
                        inputMode="numeric"
                        placeholder="0000 0000 0000 0000"
                        maxLength={19}
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        className={`${INPUT_CLASS} font-mono text-sm! px-3! py-[0.55rem]!`}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="card-expiry"
                        className="block text-xs font-bold text-[#68756c] dark:text-[#dce8e0] mb-1"
                      >
                        Срок действия (ММ/ГГ)
                      </label>
                      <input
                        id="card-expiry"
                        type="text"
                        inputMode="numeric"
                        placeholder="11/28"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={handleCardExpiryChange}
                        className={`${INPUT_CLASS} font-mono text-sm! px-3! py-[0.55rem]!`}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="card-cvv"
                        className="block text-xs font-bold text-[#68756c] dark:text-[#dce8e0] mb-1"
                      >
                        CVV / CVC
                      </label>
                      <input
                        id="card-cvv"
                        type="password"
                        inputMode="numeric"
                        placeholder="***"
                        maxLength={3}
                        value={cardCvv}
                        onChange={handleCardCvvChange}
                        className={`${INPUT_CLASS} font-mono text-sm! px-3! py-[0.55rem]!`}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="grid gap-[0.4rem]">
                <label
                  htmlFor="order-comment"
                  className="font-bold text-sm text-[#202923] dark:text-white"
                >
                  Адрес доставки или комментарий к заказу
                </label>
                <textarea
                  id="order-comment"
                  rows={3}
                  value={customerComment}
                  onChange={(e) => setCustomerComment(e.target.value)}
                  placeholder="Укажите улицу, дом, отделение Европочты/Белпочты или пожелания по сборке комплекта..."
                  className={`${INPUT_CLASS} resize-y`}
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                <Button type="submit" variant="primary" size="lg">
                  Подтвердить и оформить заказ
                </Button>
                <Text variant="small" className="max-w-xs">
                  Нажимая кнопку, вы подтверждаете корректность данных. Оплата производится в BYN с выдачей чека.
                </Text>
              </div>
            </form>
          </Card>
        </div>

        <aside className="lg:sticky lg:top-28" aria-label="Сводка заказа">
          <Card variant="surface">
            <Image
              src="/images/cart-payment.jpg"
              alt="Оплата и покупка рыболовных снастей FishKA"
              className="w-full h-36 border border-[#dce4dc] dark:border-[#2f4539] mb-4"
            />
            <Title level={2} size="h3" className="mb-4">
              Итого по заказу
            </Title>

            <div className="grid gap-[0.65rem] text-sm pb-4 border-b border-[#dce4dc] dark:border-[#2f4539]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#68756c] dark:text-[#dce8e0]">
                  Стоимость товаров:
                </span>
                <strong className="tabular-nums">{goodsSum.toFixed(2)} BYN</strong>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#68756c] dark:text-[#dce8e0]">
                  Доставка:
                </span>
                <strong className="tabular-nums">{deliveryText}</strong>
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-2 py-[0.9rem]">
              <span className="font-bold">К оплате:</span>
              <strong className="text-xl font-extrabold text-[#174d3b] dark:text-[#e7b34c] tabular-nums">
                {finalSum.toFixed(2)} BYN
              </strong>
            </div>

            <p
              className={`m-0 mb-4 p-3 rounded-lg text-xs font-bold flex items-start gap-2 ${
                freeNoteActive
                  ? 'bg-[#174d3b]/[0.14] text-[#174d3b] dark:bg-emerald-500/22 dark:text-white'
                  : 'bg-[#e7b34c]/22 text-[#202923] dark:text-white'
              }`.trim()}
            >
              <Icon
                name={hasPreorderItems ? 'clock' : freeNoteActive ? 'check-circle' : 'info'}
                size="sm"
                className="shrink-0 mt-0.5"
              />
              <span>{freeNoteText}</span>
            </p>

            <div className="pt-3 border-t border-[#dce4dc] dark:border-[#2f4539] text-xs text-[#68756c] dark:text-[#dce8e0] grid gap-1.5">
              <p className="m-0 flex items-center gap-2">
                <Icon name="check" size="sm" className="text-[#174d3b] dark:text-[#e7b34c] shrink-0" />
                <span>Обработка заказа в течение 30 минут</span>
              </p>
              <p className="m-0 flex items-center gap-2">
                <Icon name="check" size="sm" className="text-[#174d3b] dark:text-[#e7b34c] shrink-0" />
                <span>Жёсткий тубус для удилищ бесплатно</span>
              </p>
              <p className="m-0 flex items-center gap-2">
                <Icon name="check" size="sm" className="text-[#174d3b] dark:text-[#e7b34c] shrink-0" />
                <span>Гарантия возврата и обмена 30 дней</span>
              </p>
            </div>
          </Card>
        </aside>
        </div>
      )}

      <ProductModal
        product={modalProduct}
        cartQty={modalCartQty}
        isCompared={isModalCompared}
        isFavorite={isModalFavorite}
        onClose={() => setModalProduct(null)}
        onAddToCart={onAddToCart}
        onIncrement={onIncrementCart}
        onDecrement={onDecrementCart}
        onToggleCompare={onToggleCompare}
        onToggleFavorite={onToggleFavorite}
        onViewProduct={onViewProduct}
      />
    </Section>
  );
}

export default Cart;
