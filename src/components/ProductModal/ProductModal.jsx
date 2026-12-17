import { useEffect, useMemo, useRef } from 'react';
import Title from '../Title/Title';
import Text from '../Text/Text';
import Image from '../Image/Image';
import Button from '../Button/Button';
import Icon from '../Icon/Icon';
import Tooltip from '../Tooltip/Tooltip';
import {
  cleanProductDescription,
  getProductCategoryLabel,
} from '../../utils/compareSpecs';

export function ProductModal({
  product,
  cartQty = 0,
  isCompared = false,
  isFavorite = false,
  onClose,
  onAddToCart,
  onIncrement,
  onDecrement,
  onToggleCompare,
  onToggleFavorite,
  onViewProduct,
}) {
  const onCloseRef = useRef(onClose);
  const onViewProductRef = useRef(onViewProduct);
  const lastTrackedIdRef = useRef(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    onViewProductRef.current = onViewProduct;
  }, [onViewProduct]);

  const isModalOpen = Boolean(product);

  useEffect(() => {
    if (!isModalOpen) return undefined;

    document.body.classList.add('modal-open');

    const handleKey = (e) => {
      if (e.key === 'Escape') onCloseRef.current?.();
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.classList.remove('modal-open');
      window.removeEventListener('keydown', handleKey);
    };
  }, [isModalOpen]);

  useEffect(() => {
    if (!product?.id) {
      lastTrackedIdRef.current = null;
      return;
    }
    const idStr = String(product.id);
    if (lastTrackedIdRef.current === idStr) return;
    lastTrackedIdRef.current = idStr;
    onViewProductRef.current?.(product);
  }, [product]);

  const descriptionHtml = useMemo(() => {
    if (!product) return '';
    return (
      cleanProductDescription(product.fullDesc, product.title) ||
      product.shortDesc ||
      ''
    );
  }, [product]);

  if (!product) return null;

  const formattedPrice = Number(product.price || 0).toFixed(2);
  const categoryLabel = getProductCategoryLabel(product);

  return (
    <div
      className="fixed inset-0 z-80 flex items-center justify-center p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
    >
      <div
        className="absolute inset-0 bg-[#0c1a14]/75 backdrop-blur-xs cursor-pointer"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-205 max-h-[90vh] overflow-y-auto bg-white dark:bg-[#1b2b23] border border-[#dce4dc] dark:border-[#2f4539] rounded-2xl shadow-[0_25px_50px_rgba(0,0,0,0.25)] p-6 md:p-8">
        <button
          type="button"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full border border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#1b2b23] text-[#202923] dark:text-white text-base font-bold inline-flex items-center justify-center cursor-pointer transition-colors duration-200 hover:bg-[#174d3b] hover:border-[#174d3b] hover:text-white dark:hover:bg-[#e7b34c] dark:hover:border-[#e7b34c] dark:hover:text-[#111a15]"
          onClick={onClose}
          aria-label="Закрыть окно"
        >
          ✕
        </button>

        <div className="grid grid-cols-1 md:grid-cols-[310px_1fr] gap-6 md:gap-8 items-center">
          <div className="flex items-center justify-center bg-white border border-[#dce4dc] dark:border-[#2f4539] rounded-xl p-5 min-h-55 md:min-h-72.5">
            <Image
              src={product.img}
              alt={product.title}
              fit="contain"
              variant="product"
              loading="eager"
              className="max-h-65 w-full"
            />
          </div>

          <div className="flex flex-col h-full min-w-0">
            <span className="text-[0.7rem] font-bold uppercase tracking-wider text-[#68756c] dark:text-[#dce8e0] mb-2">
              {categoryLabel}
            </span>
            <Title
              level={2}
              size="h3"
              id="modal-product-title"
              className="mb-4 pr-8"
            >
              {product.title}
            </Title>

            <div
              className="product-specs text-sm leading-[1.6] text-[#68756c] dark:text-[#dce8e0] mb-6 overflow-y-auto max-h-62.5 pr-2"
              dangerouslySetInnerHTML={{ __html: descriptionHtml }}
            />

            <div className="mt-auto pt-4 border-t border-[#dce4dc] dark:border-[#2f4539] flex items-center justify-between gap-4 flex-wrap sm:flex-nowrap">
              <Text
                variant="price"
                className="text-2xl! text-[#174d3b]! dark:text-[#e7b34c]!"
              >
                {formattedPrice} BYN
              </Text>

              <div className="flex items-center gap-2 shrink-0">
                {onToggleFavorite && (
                  <Tooltip
                    text={
                      isFavorite
                        ? 'Убрать из избранного'
                        : 'Добавить в избранное'
                    }
                    position="top"
                    subtle
                  >
                    <Button
                      variant={isFavorite ? 'outline' : 'subtle'}
                      ariaLabel={
                        isFavorite
                          ? 'Убрать из избранного'
                          : 'Добавить в избранное'
                      }
                      onClick={() => onToggleFavorite(product)}
                      className={`px-3! py-[0.58rem]! ${
                        isFavorite
                          ? 'border-[#ff6b5b]! bg-[#ff6b5b]/10! text-[#ff6b5b]! dark:border-[#ff6b5b]! dark:text-[#ff6b5b]!'
                          : ''
                      }`.trim()}
                    >
                      <Icon
                        name={isFavorite ? 'heart-filled' : 'heart'}
                        size="md"
                      />
                    </Button>
                  </Tooltip>
                )}

                {onToggleCompare && (
                  <Tooltip
                    text={
                      isCompared
                        ? 'Убрать из сравнения'
                        : 'Добавить в сравнение'
                    }
                    position="top"
                    subtle
                  >
                    <Button
                      variant={isCompared ? 'outline' : 'subtle'}
                      ariaLabel={
                        isCompared
                          ? 'Убрать из сравнения'
                          : 'Добавить в сравнение'
                      }
                      onClick={() => onToggleCompare(product)}
                      className={`px-3! py-[0.58rem]! ${
                        isCompared
                          ? 'border-[#174d3b]! bg-[#174d3b]/10! dark:border-[#e7b34c]! dark:bg-[#e7b34c]/15!'
                          : ''
                      }`.trim()}
                    >
                      <Icon name="compare" size="md" />
                    </Button>
                  </Tooltip>
                )}

                {cartQty > 0 ? (
                  <div className="flex items-center gap-2 bg-white dark:bg-[#111a15] border border-[#174d3b] dark:border-[#e7b34c] rounded-xl p-[0.2rem] h-11">
                    <button
                      type="button"
                      className="w-10 h-10 inline-flex items-center justify-center bg-transparent border-0 text-[#202923] dark:text-white font-bold text-[1.1rem] cursor-pointer hover:text-[#174d3b] dark:hover:text-[#e7b34c]"
                      onClick={() => onDecrement(product.id)}
                      aria-label="Уменьшить количество"
                    >
                      −
                    </button>
                    <span className="min-w-6 text-center font-bold text-[#202923] dark:text-white">
                      {cartQty}
                    </span>
                    <button
                      type="button"
                      className="w-10 h-10 inline-flex items-center justify-center bg-transparent border-0 text-[#202923] dark:text-white font-bold text-[1.1rem] cursor-pointer hover:text-[#174d3b] dark:hover:text-[#e7b34c]"
                      onClick={() => onIncrement(product.id)}
                      aria-label="Увеличить количество"
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <Button variant="primary" onClick={() => onAddToCart(product)}>
                    В корзину
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductModal;
