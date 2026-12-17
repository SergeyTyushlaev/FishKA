import { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router';
import Section from '../../components/Section/Section';
import Card from '../../components/Card/Card';
import Button from '../../components/Button/Button';
import Icon from '../../components/Icon/Icon';
import ProductModal from '../../components/ProductModal/ProductModal';

export function Favorites() {
  const {
    favorites = [],
    cart = [],
    compareItems = [],
    onAddToCart,
    onIncrementCart,
    onDecrementCart,
    onToggleCompare,
    onToggleFavorite,
    onRemoveFavorite,
    onClearFavorites,
    onMoveFavoritesToCart,
    onViewProduct,
  } = useOutletContext();

  const navigate = useNavigate();
  const [selectedProduct, setSelectedProduct] = useState(null);

  const totalSum = favorites.reduce(
    (sum, item) => sum + Number(item.price || 0),
    0
  );

  return (
    <>
      <Section id="favorites">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <span className="inline-block py-[0.3rem] px-3.5 rounded-full text-xs font-extrabold uppercase tracking-[0.06em] mb-3 bg-[#174d3b]/10 dark:bg-[#e7b34c]/15 text-[#174d3b] dark:text-[#e7b34c]">
              Отложенные снасти
            </span>
            <h1 className="m-0 text-[1.75rem] lg:text-[2.125rem] font-extrabold text-[#202923] dark:text-white tracking-[-0.02em]">
              Избранное
            </h1>
            {favorites.length > 0 && (
              <p className="mt-1 mb-0 text-[0.9375rem] text-[#68756c] dark:text-[#a8b8ae]">
                Сохранено позиций: {favorites.length} на сумму{' '}
                <strong className="text-[#174d3b] dark:text-[#e7b34c]">
                  {totalSum.toFixed(2)} BYN
                </strong>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {favorites.length > 0 && (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={onMoveFavoritesToCart}
                >
                  Перенести всё в корзину
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onClearFavorites}
                >
                  Очистить
                </Button>
              </>
            )}
            <Button
              variant="subtle"
              size="sm"
              onClick={() => navigate('/catalog')}
            >
              ← В каталог
            </Button>
          </div>
        </div>

        {favorites.length === 0 ? (
          <div className="bg-[#f8faf8] dark:bg-[#18261f] border border-[#dce4dc] dark:border-[#2f4539] rounded-xl p-10 text-center max-w-xl mx-auto">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[#174d3b]/10 dark:bg-[#e7b34c]/12 flex items-center justify-center text-[#174d3b] dark:text-[#e7b34c]">
              <Icon name="heart" size="lg" />
            </div>
            <h2 className="m-0 mb-2 text-lg font-extrabold text-[#202923] dark:text-white">
              В избранном пока пусто
            </h2>
            <p className="m-0 mb-5 text-sm text-[#68756c] dark:text-[#a8b8ae] leading-relaxed">
              Открывайте карточки интересующих снастей в каталоге и отмечайте
              сердечком позиции, к которым хотите вернуться позже.
            </p>
            <Button variant="primary" onClick={() => navigate('/catalog')}>
              Перейти в каталог
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 items-stretch">
            {favorites.map((product) => {
              const inStock = product.stock !== false;
              const cartItem = cart.find(
                (i) => String(i.id) === String(product.id)
              );
              const qty = cartItem ? cartItem.qty : 0;

              return (
                <Card
                  key={product.id}
                  variant="product"
                  image={product.img}
                  title={product.title}
                  description={
                    product.shortDesc ||
                    (inStock ? 'В наличии' : 'Под заказ')
                  }
                  price={Number(product.price).toFixed(2)}
                  onClick={() => setSelectedProduct(product)}
                  actions={
                    <div className="flex items-center gap-2 w-full">
                      {qty > 0 ? (
                        <div className="flex items-center justify-between flex-1 bg-[#f8faf8] dark:bg-[#203229] border border-[#174d3b] dark:border-[#e7b34c] rounded-lg px-2 py-1">
                          <button
                            type="button"
                            aria-label="Уменьшить количество"
                            onClick={() => onDecrementCart(product.id)}
                            className="w-7 h-7 rounded-md font-extrabold text-[#174d3b] dark:text-[#e7b34c] hover:bg-[#174d3b]/10 dark:hover:bg-[#e7b34c]/15 cursor-pointer"
                          >
                            −
                          </button>
                          <span className="text-sm font-extrabold text-[#202923] dark:text-white">
                            {qty} шт.
                          </span>
                          <button
                            type="button"
                            aria-label="Увеличить количество"
                            onClick={() => onIncrementCart(product.id)}
                            className="w-7 h-7 rounded-md font-extrabold text-[#174d3b] dark:text-[#e7b34c] hover:bg-[#174d3b]/10 dark:hover:bg-[#e7b34c]/15 cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <Button
                          variant="primary"
                          size="sm"
                          fullWidth
                          disabled={!inStock}
                          onClick={() => onAddToCart(product)}
                        >
                          {inStock ? 'В корзину' : 'Нет в наличии'}
                        </Button>
                      )}

                      <Button
                        variant="outline"
                        size="sm"
                        ariaLabel="Удалить из избранного"
                        title="Удалить из избранного"
                        onClick={() => onRemoveFavorite(product.id)}
                        className="shrink-0 px-2.5!"
                      >
                        <Icon name="trash" size="sm" />
                      </Button>
                    </div>
                  }
                />
              );
            })}
          </div>
        )}
      </Section>

      <ProductModal
        product={selectedProduct}
        cartQty={
          selectedProduct
            ? cart.find((i) => String(i.id) === String(selectedProduct.id))
                ?.qty || 0
            : 0
        }
        isCompared={
          selectedProduct
            ? compareItems.some(
                (i) => String(i.id) === String(selectedProduct.id)
              )
            : false
        }
        isFavorite={
          selectedProduct
            ? favorites.some(
                (i) => String(i.id) === String(selectedProduct.id)
              )
            : false
        }
        onClose={() => setSelectedProduct(null)}
        onAddToCart={onAddToCart}
        onIncrement={onIncrementCart}
        onDecrement={onDecrementCart}
        onToggleCompare={onToggleCompare}
        onToggleFavorite={onToggleFavorite}
        onViewProduct={onViewProduct}
      />
    </>
  );
}

export default Favorites;
