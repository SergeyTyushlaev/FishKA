import { Suspense, useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import Header from '../Header/Header';
import Main from '../Main/Main';
import Newsletter from '../Newsletter/Newsletter';
import Footer from '../Footer/Footer';
import AuthModal from '../AuthModal/AuthModal';
import Toast from '../Toast/Toast';

const HEADER_MENU_ITEMS = [
  { label: 'Главная', href: '/' },
  { label: 'Каталог', href: '/catalog' },
  { label: 'База знаний', href: '/guide' },
  { label: 'Доставка и оплата', href: '/delivery' },
  { label: 'О магазине', href: '/about' },
];

const FOOTER_MENU_ITEMS = [
  { label: 'Главная страница', href: '/' },
  { label: 'Весь каталог снастей', href: '/catalog' },
  { label: 'База знаний рыбака', href: '/guide' },
  { label: 'Избранные товары', href: '/favorites' },
  { label: 'Сравнение товаров', href: '/compare' },
  { label: 'Доставка и оплата', href: '/delivery' },
  { label: 'О магазине и гарантии', href: '/about' },
  { label: 'Корзина покупок', href: '/cart' },
];

function loadInitialUser() {
  const loggedEmail = localStorage.getItem('fishka_logged_in');
  if (!loggedEmail) return null;
  const users = JSON.parse(localStorage.getItem('fishka_users') || '[]');
  return (
    users.find((u) => u.email === loggedEmail) || {
      email: loggedEmail,
      name: loggedEmail.split('@')[0],
    }
  );
}

export function RootLayout() {
  const { pathname, hash } = useLocation();

  const [theme, setTheme] = useState(
    () => localStorage.getItem('fishka_theme') || 'theme-light'
  );

  const [cart, setCart] = useState(() =>
    JSON.parse(localStorage.getItem('fishka_cart') || '[]')
  );

  const [compareItems, setCompareItems] = useState(() =>
    JSON.parse(localStorage.getItem('fishka_compare') || '[]')
  );

  const [favorites, setFavorites] = useState(() =>
    JSON.parse(localStorage.getItem('fishka_favorites') || '[]')
  );

  const [recentlyViewed, setRecentlyViewed] = useState(() =>
    JSON.parse(localStorage.getItem('fishka_recently_viewed') || '[]')
  );

  const [orders, setOrders] = useState(() =>
    JSON.parse(localStorage.getItem('fishka_orders') || '[]')
  );

  const [currentUser, setCurrentUser] = useState(loadInitialUser);
  const [authSessionVersion, setAuthSessionVersion] = useState(0);
  const [authModal, setAuthModal] = useState({ isOpen: false, mode: 'login' });
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const isDark = theme === 'theme-dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.body.classList.remove('theme-light', 'theme-dark');
    document.body.classList.add(theme);
    localStorage.setItem('fishka_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('fishka_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('fishka_compare', JSON.stringify(compareItems));
  }, [compareItems]);

  useEffect(() => {
    localStorage.setItem('fishka_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(
      'fishka_recently_viewed',
      JSON.stringify(recentlyViewed)
    );
  }, [recentlyViewed]);

  useEffect(() => {
    localStorage.setItem('fishka_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname, hash]);

  const showNotification = useCallback((message, icon = '⚠️') => {
    setToast({ id: Date.now(), message, icon });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleToggleTheme = () => {
    setTheme((prev) =>
      prev === 'theme-dark' ? 'theme-light' : 'theme-dark'
    );
  };

  const handleAddToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((i) => String(i.id) === String(product.id));
      if (existing) {
        return prev.map((i) =>
          String(i.id) === String(product.id) ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          title: product.title,
          price: Number(product.price),
          img: product.img,
          qty: 1,
          inStock: product.stock !== false,
        },
      ];
    });
  };

  const handleIncrementCart = (id) => {
    setCart((prev) =>
      prev.map((i) =>
        String(i.id) === String(id) ? { ...i, qty: i.qty + 1 } : i
      )
    );
  };

  const handleDecrementCart = (id) => {
    setCart((prev) =>
      prev
        .map((i) =>
          String(i.id) === String(id) ? { ...i, qty: i.qty - 1 } : i
        )
        .filter((i) => i.qty > 0)
    );
  };

  const handleRemoveFromCart = (id) => {
    setCart((prev) => prev.filter((i) => String(i.id) !== String(id)));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleToggleCompare = (product) => {
    const exists = compareItems.some((i) => String(i.id) === String(product.id));
    if (exists) {
      setCompareItems((prev) =>
        prev.filter((i) => String(i.id) !== String(product.id))
      );
      showNotification(`«${product.title}» удалён из сравнения.`, '📊');
    } else {
      setCompareItems((prev) => [
        ...prev,
        {
          id: product.id,
          title: product.title,
          price: Number(product.price),
          img: product.img,
          category: product.category,
          brand: product.brand,
          stock: product.stock !== false,
          shortDesc: product.shortDesc || '',
          fullDesc: product.fullDesc || '',
        },
      ]);
      showNotification(`«${product.title}» добавлен в сравнение.`, '📊');
    }
  };

  const handleRemoveFromCompare = (id) => {
    setCompareItems((prev) => prev.filter((i) => String(i.id) !== String(id)));
  };

  const handleClearCompare = () => {
    setCompareItems([]);
  };

  const handleToggleFavorite = (product) => {
    const exists = favorites.some((i) => String(i.id) === String(product.id));
    if (exists) {
      setFavorites((prev) =>
        prev.filter((i) => String(i.id) !== String(product.id))
      );
      showNotification(`«${product.title}» удалён из избранного.`, '🤍');
    } else {
      setFavorites((prev) => [
        {
          id: product.id,
          title: product.title,
          price: Number(product.price),
          img: product.img,
          category: product.category,
          brand: product.brand,
          stock: product.stock !== false,
          shortDesc: product.shortDesc || '',
          fullDesc: product.fullDesc || '',
        },
        ...prev,
      ]);
      showNotification(`«${product.title}» добавлен в избранное.`, '❤️');
    }
  };

  const handleRemoveFavorite = (id) => {
    setFavorites((prev) => prev.filter((i) => String(i.id) !== String(id)));
  };

  const handleClearFavorites = () => {
    setFavorites([]);
  };

  const handleMoveFavoritesToCart = () => {
    const available = favorites.filter((item) => item.stock !== false);
    if (available.length === 0) {
      showNotification('В избранном нет товаров в наличии для заказа.');
      return 0;
    }

    setCart((prev) => {
      const next = [...prev];
      available.forEach((product) => {
        const idx = next.findIndex((i) => String(i.id) === String(product.id));
        if (idx >= 0) {
          next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        } else {
          next.push({
            id: product.id,
            title: product.title,
            price: Number(product.price),
            img: product.img,
            qty: 1,
            inStock: product.stock !== false,
          });
        }
      });
      return next;
    });

    showNotification(
      `Перенесено в корзину товаров: ${available.length}.`,
      '🛒'
    );
    return available.length;
  };

  const handleTrackViewed = useCallback((product) => {
    if (!product || !product.id) return;
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((i) => String(i.id) !== String(product.id));
      const compact = {
        id: product.id,
        title: product.title,
        price: Number(product.price),
        img: product.img,
        category: product.category,
        brand: product.brand,
        stock: product.stock !== false,
        shortDesc: product.shortDesc || '',
        fullDesc: product.fullDesc || '',
      };
      return [compact, ...filtered].slice(0, 8);
    });
  }, []);

  const handleRecordOrder = (orderData) => {
    const newOrder = {
      id: `FK-${Date.now().toString().slice(-6)}`,
      date: new Date().toISOString(),
      status: 'Принят в обработку',
      userEmail: currentUser?.email || '',
      ...orderData,
    };
    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const handleUpdateProfile = (updates) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, ...updates };
    setCurrentUser(updatedUser);

    const users = JSON.parse(localStorage.getItem('fishka_users') || '[]');
    const idx = users.findIndex((u) => u.email === currentUser.email);
    if (idx >= 0) {
      users[idx] = { ...users[idx], ...updates };
    } else {
      users.push(updatedUser);
    }
    localStorage.setItem('fishka_users', JSON.stringify(users));
  };

  const handleLogout = () => {
    localStorage.removeItem('fishka_logged_in');
    setCurrentUser(null);
    setAuthSessionVersion((v) => v + 1);
    showNotification('Вы успешно вышли из аккаунта.', '👋');
  };

  const handleRequireAuth = () => {
    showNotification(
      'Для оформления заказа необходимо войти в аккаунт или зарегистрироваться.'
    );
    setAuthModal({ isOpen: true, mode: 'login' });
  };

  const totalCartQty = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#111a15] text-[#202923] dark:text-white transition-colors duration-200">
      <Header
        menuItems={HEADER_MENU_ITEMS}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        cartCount={totalCartQty}
        favoritesCount={favorites.length}
        compareCount={compareItems.length}
        currentUser={currentUser}
        onOpenLogin={() => setAuthModal({ isOpen: true, mode: 'login' })}
        onOpenRegister={() => setAuthModal({ isOpen: true, mode: 'register' })}
        onLogout={handleLogout}
      />

      <Main className="flex-1">
        <Suspense
          fallback={
            <div className="py-16 text-center text-[#536459] dark:text-[#a8b8af]">
              Загрузка...
            </div>
          }
        >
          <Outlet
            context={{
              cart,
              compareItems,
              favorites,
              recentlyViewed,
              orders,
              currentUser,
              authSessionVersion,
              onAddToCart: handleAddToCart,
              onIncrementCart: handleIncrementCart,
              onDecrementCart: handleDecrementCart,
              onRemoveFromCart: handleRemoveFromCart,
              onClearCart: handleClearCart,
              onToggleCompare: handleToggleCompare,
              onRemoveFromCompare: handleRemoveFromCompare,
              onClearCompare: handleClearCompare,
              onToggleFavorite: handleToggleFavorite,
              onRemoveFavorite: handleRemoveFavorite,
              onClearFavorites: handleClearFavorites,
              onMoveFavoritesToCart: handleMoveFavoritesToCart,
              onViewProduct: handleTrackViewed,
              onRecordOrder: handleRecordOrder,
              onUpdateProfile: handleUpdateProfile,
              onRequireAuth: handleRequireAuth,
              onOpenLogin: () => setAuthModal({ isOpen: true, mode: 'login' }),
              onOpenRegister: () =>
                setAuthModal({ isOpen: true, mode: 'register' }),
              onNotify: showNotification,
            }}
          />
        </Suspense>
      </Main>

      <Newsletter onNotify={showNotification} />

      <Footer menuItems={FOOTER_MENU_ITEMS} />

      <AuthModal
        isOpen={authModal.isOpen}
        mode={authModal.mode}
        onSwitchMode={(nextMode) =>
          setAuthModal({ isOpen: true, mode: nextMode })
        }
        onClose={() => setAuthModal((prev) => ({ ...prev, isOpen: false }))}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setAuthSessionVersion((v) => v + 1);
        }}
        onNotify={showNotification}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default RootLayout;
