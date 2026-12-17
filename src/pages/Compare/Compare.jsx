import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router';
import Section from '../../components/Section/Section';
import Title from '../../components/Title/Title';
import Text from '../../components/Text/Text';
import Image from '../../components/Image/Image';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import Icon from '../../components/Icon/Icon';
import Tooltip from '../../components/Tooltip/Tooltip';
import ProductModal from '../../components/ProductModal/ProductModal';
import { buildComparisonMatrix } from '../../utils/compareSpecs';

const STICKY_TOP_OFFSET = 85;

export function Compare() {
  const navigate = useNavigate();
  const {
    cart = [],
    compareItems = [],
    favorites = [],
    onAddToCart,
    onIncrementCart,
    onDecrementCart,
    onToggleCompare,
    onToggleFavorite,
    onViewProduct,
    onRemoveFromCompare,
    onClearCompare,
  } = useOutletContext() || {};

  const [onlyDiffs, setOnlyDiffs] = useState(false);
  const [modalProduct, setModalProduct] = useState(null);
  const [showStickyHeader, setShowStickyHeader] = useState(false);
  const [canScrollX, setCanScrollX] = useState(false);
  const [stickyBox, setStickyBox] = useState({
    left: 0,
    width: 0,
    top: STICKY_TOP_OFFSET,
  });

  const tableCardRef = useRef(null);
  const bodyScrollRef = useRef(null);
  const stickyScrollRef = useRef(null);
  const fullHeaderRowRef = useRef(null);
  const syncingScrollRef = useRef(false);

  const { criteriaOrder, specsById } = useMemo(
    () => buildComparisonMatrix(compareItems),
    [compareItems]
  );

  const rows = useMemo(() => {
    const baseRows = [
      {
        id: '__price__',
        label: 'Цена',
        getValue: (product) => `${Number(product.price || 0).toFixed(2)} BYN`,
        isPrice: true,
      },
      {
        id: '__stock__',
        label: 'Наличие',
        getValue: (product) =>
          product.stock !== false ? 'Есть в наличии' : 'Под заказ',
        isStock: true,
      },
      ...criteriaOrder.map((key) => ({
        id: `spec-${key}`,
        label: key,
        getValue: (product) =>
          specsById.get(String(product.id))?.get(key) || '',
      })),
    ];

    if (!onlyDiffs || compareItems.length <= 1) {
      return baseRows;
    }

    return baseRows.filter((row) => {
      const values = compareItems.map((product) =>
        row.getValue(product).trim().toLowerCase()
      );
      return new Set(values).size > 1;
    });
  }, [criteriaOrder, specsById, onlyDiffs, compareItems]);

  useEffect(() => {
    if (compareItems.length === 0) {
      return undefined;
    }

    const updateStickyState = () => {
      const cardEl = tableCardRef.current;
      const headerRowEl = fullHeaderRowRef.current;
      if (!cardEl || !headerRowEl) return;

      const siteHeader = document.querySelector('header');
      const topOffset = siteHeader
        ? Math.round(siteHeader.getBoundingClientRect().bottom)
        : STICKY_TOP_OFFSET;

      const cardRect = cardEl.getBoundingClientRect();
      const rowRect = headerRowEl.getBoundingClientRect();

      const shouldShow =
        rowRect.bottom <= topOffset + 8 &&
        cardRect.bottom > topOffset + 96;

      setShowStickyHeader(shouldShow);
      setStickyBox((prev) => {
        if (
          prev.left === cardRect.left &&
          prev.width === cardRect.width &&
          prev.top === topOffset
        ) {
          return prev;
        }
        return { left: cardRect.left, width: cardRect.width, top: topOffset };
      });
    };

    updateStickyState();
    window.addEventListener('scroll', updateStickyState, { passive: true });
    window.addEventListener('resize', updateStickyState);

    let observer;
    if (typeof ResizeObserver !== 'undefined' && tableCardRef.current) {
      observer = new ResizeObserver(updateStickyState);
      observer.observe(tableCardRef.current);
    }

    return () => {
      window.removeEventListener('scroll', updateStickyState);
      window.removeEventListener('resize', updateStickyState);
      if (observer) observer.disconnect();
    };
  }, [compareItems.length, rows.length]);

  useEffect(() => {
    if (
      showStickyHeader &&
      stickyScrollRef.current &&
      bodyScrollRef.current
    ) {
      stickyScrollRef.current.scrollLeft = bodyScrollRef.current.scrollLeft;
    }
  }, [showStickyHeader, compareItems.length]);

  const handleBodyScroll = () => {
    if (syncingScrollRef.current) return;
    if (!stickyScrollRef.current || !bodyScrollRef.current) return;
    syncingScrollRef.current = true;
    stickyScrollRef.current.scrollLeft = bodyScrollRef.current.scrollLeft;
    requestAnimationFrame(() => {
      syncingScrollRef.current = false;
    });
  };

  const handleStickyScroll = () => {
    if (syncingScrollRef.current) return;
    if (!stickyScrollRef.current || !bodyScrollRef.current) return;
    syncingScrollRef.current = true;
    bodyScrollRef.current.scrollLeft = stickyScrollRef.current.scrollLeft;
    requestAnimationFrame(() => {
      syncingScrollRef.current = false;
    });
  };

  const getCartQty = (id) => {
    const found = cart.find((item) => String(item.id) === String(id));
    return found ? found.qty : 0;
  };

  const modalCartQty = modalProduct ? getCartQty(modalProduct.id) : 0;
  const isModalCompared = modalProduct
    ? compareItems.some((item) => String(item.id) === String(modalProduct.id))
    : false;
  const isModalFavorite = modalProduct
    ? favorites.some((item) => String(item.id) === String(modalProduct.id))
    : false;

  const minTableWidth = 128 + compareItems.length * 210;
  const stickyVisible = compareItems.length > 0 && showStickyHeader;

  useEffect(() => {
    const el = bodyScrollRef.current;
    if (!el) return undefined;
    const checkOverflow = () => {
      setCanScrollX(el.scrollWidth > el.clientWidth + 4);
    };
    checkOverflow();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(checkOverflow);
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [compareItems.length, rows.length]);

  const scrollTableBy = (delta) => {
    if (!bodyScrollRef.current) return;
    bodyScrollRef.current.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const renderColGroup = () => (
    <colgroup>
      <col className="w-32 sm:w-55" />
      {compareItems.map((product) => (
        <col key={`col-${product.id}`} />
      ))}
    </colgroup>
  );

  return (
    <Section>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <Text variant="badge">Сопоставление характеристик</Text>
          <Title level={1} className="mt-3">
            Сравнение товаров
          </Title>
        </div>

        {compareItems.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            {compareItems.length > 1 && (
              <Button
                variant={onlyDiffs ? 'primary' : 'subtle'}
                size="sm"
                aria-pressed={onlyDiffs}
                onClick={() => setOnlyDiffs((prev) => !prev)}
              >
                {onlyDiffs && <Icon name="check" size="sm" />}
                <span>Только отличия</span>
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/catalog')}
            >
              + Добавить товары
            </Button>
            <Button variant="danger" size="sm" onClick={onClearCompare}>
              Очистить список
            </Button>
          </div>
        )}
      </div>

      {compareItems.length === 0 ? (
        <Card variant="surface">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 py-2">
            <div>
              <Title level={2} size="h3" className="mb-2">
                Вы не выбрали ни одного товара для сравнения
              </Title>
              <Text variant="muted">
                Откройте карточку любого товара в каталоге и нажмите кнопку сравнения, чтобы сравнить характеристики разных снастей в одной таблице.
              </Text>
            </div>
            <div className="shrink-0">
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/catalog')}
              >
                Перейти в каталог
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <>
          {canScrollX && (
            <div className="flex items-center justify-between gap-3 mb-3 px-3 py-2 rounded-lg bg-[#f5f7f4] dark:bg-[#16231c] border border-[#dce4dc] dark:border-[#2f4539] text-xs font-semibold text-[#68756c] dark:text-[#dce8e0]">
              <span>Таблица шире экрана ‒ прокручивайте колонки по горизонтали</span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollTableBy(-220)}
                  aria-label="Прокрутить таблицу влево"
                  className="px-2.5 py-1 rounded-md border border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#1b2b23] text-[#202923] dark:text-white hover:border-[#174d3b] dark:hover:border-[#e7b34c] cursor-pointer"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => scrollTableBy(220)}
                  aria-label="Прокрутить таблицу вправо"
                  className="px-2.5 py-1 rounded-md border border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#1b2b23] text-[#202923] dark:text-white hover:border-[#174d3b] dark:hover:border-[#e7b34c] cursor-pointer"
                >
                  →
                </button>
              </div>
            </div>
          )}

          <div
            aria-hidden={!stickyVisible}
            style={{
              top: `${stickyBox.top || STICKY_TOP_OFFSET}px`,
              left: `${stickyBox.left}px`,
              width: `${stickyBox.width}px`,
            }}
            className={`fixed z-30 rounded-b-xl border-x border-b border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#1b2b23] shadow-[0_10px_28px_rgba(0,0,0,0.14)] ${
              stickyVisible ? 'block' : 'hidden'
            }`.trim()}
          >
            <div
              ref={stickyScrollRef}
              onScroll={handleStickyScroll}
              className="overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden"
            >
              <table
                className="w-full border-collapse table-fixed text-sm text-left"
                style={{ minWidth: `${minTableWidth}px` }}
              >
                {renderColGroup()}
                <tbody>
                  <tr>
                    <th
                      scope="row"
                      className="sticky left-0 z-10 px-3.5 sm:px-4 py-2.5 font-bold text-[#68756c] dark:text-[#dce8e0] bg-[#f5f7f4] dark:bg-[#16231c] border-r border-[#dce4dc] dark:border-[#2f4539] align-middle"
                    >
                      Товар
                    </th>
                    {compareItems.map((product) => (
                      <td
                        key={`sticky-${product.id}`}
                        className="px-3 py-2 align-middle border-r last:border-r-0 border-[#dce4dc] dark:border-[#2f4539]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <button
                            type="button"
                            onClick={() => setModalProduct(product)}
                            className="w-11 h-11 shrink-0 bg-white rounded-lg border border-[#dce4dc] dark:border-[#2f4539] p-1 flex items-center justify-center cursor-pointer transition-transform duration-200 hover:scale-105"
                            aria-label={`Открыть карточку ${product.title}`}
                          >
                            <Image
                              src={product.img}
                              alt={product.title}
                              fit="contain"
                              variant="product"
                              className="max-h-full max-w-full"
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => setModalProduct(product)}
                            className="bg-transparent border-0 p-0 text-left text-xs font-bold text-[#174d3b] dark:text-[#e7b34c] hover:underline cursor-pointer line-clamp-2 min-w-0"
                          >
                            {product.title}
                          </button>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div
            ref={tableCardRef}
            className="rounded-xl border border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#1b2b23] shadow-[0_1px_3px_rgba(0,0,0,0.06)] overflow-hidden"
          >
            <div
              ref={bodyScrollRef}
              onScroll={handleBodyScroll}
              className="overflow-x-auto"
            >
              <table
                className="w-full border-collapse table-fixed text-sm text-left"
                style={{ minWidth: `${minTableWidth}px` }}
              >
                {renderColGroup()}
                <tbody>
                  <tr
                    ref={fullHeaderRowRef}
                    className="border-b border-[#dce4dc] dark:border-[#2f4539]"
                  >
                    <th
                      scope="row"
                      className="sticky left-0 z-10 p-4 font-bold text-[#68756c] dark:text-[#dce8e0] bg-[#f5f7f4] dark:bg-[#16231c] border-r border-[#dce4dc] dark:border-[#2f4539] align-top"
                    >
                      Товар
                    </th>
                    {compareItems.map((product) => (
                      <td
                        key={product.id}
                        className="p-4 align-top border-r last:border-r-0 border-[#dce4dc] dark:border-[#2f4539]"
                      >
                        <div className="flex flex-col items-center text-center gap-3">
                          <button
                            type="button"
                            onClick={() => setModalProduct(product)}
                            className="w-full h-38.75 bg-white rounded-xl border border-[#dce4dc] dark:border-[#2f4539] p-3 flex items-center justify-center cursor-pointer transition-transform duration-200 hover:scale-[1.02]"
                            aria-label={`Открыть карточку ${product.title}`}
                          >
                            <Image
                              src={product.img}
                              alt={product.title}
                              fit="contain"
                              variant="product"
                              className="max-h-full max-w-full"
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => setModalProduct(product)}
                            className="bg-transparent border-0 p-0 font-bold text-[#174d3b] dark:text-[#e7b34c] hover:underline cursor-pointer text-center line-clamp-2"
                          >
                            {product.title}
                          </button>
                        </div>
                      </td>
                    ))}
                  </tr>

                  {rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={compareItems.length + 1}
                        className="p-8 text-center text-[#68756c] dark:text-[#dce8e0]"
                      >
                        По всем характеристикам выбранные товары совпадают. Отключите фильтр «Только отличия», чтобы увидеть полную таблицу.
                      </td>
                    </tr>
                  ) : (
                    rows.map((row) => (
                      <tr
                        key={row.id}
                        className="border-b border-[#dce4dc] dark:border-[#2f4539] even:bg-[#174d3b]/2.5 dark:even:bg-white/2"
                      >
                        <th
                          scope="row"
                          className="sticky left-0 z-10 p-3.5 sm:px-4 font-semibold text-[#68756c] dark:text-[#dce8e0] bg-[#f5f7f4] dark:bg-[#16231c] border-r border-[#dce4dc] dark:border-[#2f4539] align-middle"
                        >
                          {row.label}
                        </th>
                        {compareItems.map((product) => {
                          const val = row.getValue(product);
                          return (
                            <td
                              key={`${row.id}-${product.id}`}
                              className={`p-3.5 sm:px-4 text-center align-middle border-r last:border-r-0 border-[#dce4dc] dark:border-[#2f4539] ${
                                row.isPrice
                                  ? 'font-extrabold text-base text-[#174d3b] dark:text-[#e7b34c]'
                                  : row.isStock
                                    ? product.stock !== false
                                      ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                                      : 'font-semibold text-amber-600 dark:text-[#e7b34c]'
                                    : 'text-[#202923] dark:text-white'
                              }`.trim()}
                            >
                              {val || '‒'}
                            </td>
                          );
                        })}
                      </tr>
                    ))
                  )}

                  <tr className="bg-[#f5f7f4]/60 dark:bg-[#16231c]/60">
                    <th
                      scope="row"
                      className="sticky left-0 z-10 p-4 font-semibold text-[#68756c] dark:text-[#dce8e0] bg-[#f5f7f4] dark:bg-[#16231c] border-r border-[#dce4dc] dark:border-[#2f4539]"
                    >
                      Действия
                    </th>
                    {compareItems.map((product) => {
                      const qty = getCartQty(product.id);
                      return (
                        <td
                          key={`actions-${product.id}`}
                          className="p-4 border-r last:border-r-0 border-[#dce4dc] dark:border-[#2f4539]"
                        >
                          <div className="flex items-center justify-center gap-2">
                            {qty > 0 ? (
                              <div className="flex items-center gap-[0.35rem] bg-[#202923] dark:bg-[#111a15] border border-[#202923] dark:border-[#2f4539] rounded-xl p-[0.15rem] h-9 text-white">
                                <button
                                  type="button"
                                  className="w-7 h-7 inline-flex items-center justify-center bg-transparent border-0 text-white font-bold cursor-pointer hover:text-[#e7b34c]"
                                  onClick={() => onDecrementCart(product.id)}
                                  aria-label="Уменьшить количество"
                                >
                                  −
                                </button>
                                <span className="min-w-5 text-center font-bold text-xs">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  className="w-7 h-7 inline-flex items-center justify-center bg-transparent border-0 text-white font-bold cursor-pointer hover:text-[#e7b34c]"
                                  onClick={() => onIncrementCart(product.id)}
                                  aria-label="Увеличить количество"
                                >
                                  +
                                </button>
                              </div>
                            ) : (
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => onAddToCart(product)}
                              >
                                В корзину
                              </Button>
                            )}

                            <Tooltip
                              text="Удалить из сравнения"
                              position="top"
                              subtle
                            >
                              <Button
                                variant="danger"
                                size="sm"
                                ariaLabel={`Удалить ${product.title} из сравнения`}
                                onClick={() => onRemoveFromCompare(product.id)}
                                className="px-2.5!"
                              >
                                <Icon name="trash" size="sm" />
                              </Button>
                            </Tooltip>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </>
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

export default Compare;
