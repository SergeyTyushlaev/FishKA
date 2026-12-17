import { useEffect, useMemo, useRef, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router';
import Section from '../../components/Section/Section';
import Title from '../../components/Title/Title';
import Text from '../../components/Text/Text';
import Image from '../../components/Image/Image';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import Icon from '../../components/Icon/Icon';
import ProductModal from '../../components/ProductModal/ProductModal';
import {
  extractProductSpecs,
  getProductCategoryLabel,
} from '../../utils/compareSpecs';

const CATEGORY_OPTIONS = [
  { value: 'rods', label: 'Удилища и спиннинги' },
  { value: 'reels', label: 'Катушки' },
  { value: 'lines', label: 'Лески и плетеные шнуры' },
  { value: 'lures', label: 'Приманки (воблеры, блесны, резина)' },
  { value: 'rigs', label: 'Оснастка (поплавки, кормушки)' },
  { value: 'baits', label: 'Прикормка, бойлы и дипы' },
  { value: 'storage', label: 'Ящики, чехлы и сумки' },
  { value: 'clothes', label: 'Одежда и экипировка' },
  { value: 'winter', label: 'Зимняя рыбалка' },
  {
    value: 'tourism,boats,electronics,accessories',
    label: 'Туризм, лодки и эхолоты',
  },
];

const BRAND_OPTIONS = [
  'Lucky John',
  'Akara',
  'Salmo',
  'Kaida',
  'Bison',
  'Norfin',
  'Тонар',
  'Vabik',
  'Libao',
  'Feeder Concept',
];

const MAIN_BRANDS = [...BRAND_OPTIONS];

const SMART_SUBFILTERS_BY_CATEGORY = {
  rods: [
    { key: 'Раздел', label: 'Тип удилища' },
    { key: 'Строй бланка', label: 'Строй бланка' },
    { key: 'Конструкция', label: 'Конструкция' },
    { key: 'Материал', label: 'Материал' },
  ],
  reels: [
    { key: 'Раздел', label: 'Тип катушки' },
    { key: 'Фрикцион', label: 'Фрикцион' },
    { key: 'Размер шпули', label: 'Размер шпули' },
  ],
  lines: [{ key: 'Раздел', label: 'Тип лески' }],
  lures: [{ key: 'Раздел', label: 'Тип приманки' }],
};

const ITEMS_PER_PAGE = 24;
const VALID_SORT_MODES = new Set(['popular', 'cheap', 'expensive', 'title']);

function parseCatalogUrlState(searchParams) {
  const categories = searchParams.getAll('category').filter(Boolean);
  const brands = searchParams.getAll('brand').filter(Boolean);
  const priceMin = (searchParams.get('min') || '').replace(/[^\d.]/g, '');
  const priceMax = (searchParams.get('max') || '').replace(/[^\d.]/g, '');
  const onlyInStock = searchParams.get('stock') !== 'all';

  const specFilters = {};
  for (const rawSpec of searchParams.getAll('spec')) {
    const sepIdx = rawSpec.indexOf(':');
    if (sepIdx <= 0) continue;
    const key = rawSpec.slice(0, sepIdx);
    const val = rawSpec.slice(sepIdx + 1);
    if (!val) continue;
    if (!specFilters[key]) specFilters[key] = [];
    if (!specFilters[key].includes(val)) specFilters[key].push(val);
  }

  const query = searchParams.get('q') || '';
  const rawSort = searchParams.get('sort') || 'popular';
  const sortMode = VALID_SORT_MODES.has(rawSort) ? rawSort : 'popular';
  const rawPage = Number.parseInt(searchParams.get('page') || '1', 10);
  const page = Number.isFinite(rawPage) && rawPage > 1 ? rawPage : 1;
  const openItem = searchParams.get('openItem') || '';

  return {
    filters: {
      categories,
      brands,
      priceMin,
      priceMax,
      onlyInStock,
      specFilters,
    },
    query,
    sortMode,
    page,
    openItem,
  };
}

function buildCatalogSearchParams({
  filters,
  query = '',
  sortMode = 'popular',
  page = 1,
  openItem = '',
}) {
  const params = new URLSearchParams();
  if (query.trim()) {
    params.set('q', query);
  }
  (filters.categories || []).forEach((c) => params.append('category', c));
  Object.entries(filters.specFilters || {}).forEach(([k, vals]) => {
    (vals || []).forEach((v) => params.append('spec', `${k}:${v}`));
  });
  (filters.brands || []).forEach((b) => params.append('brand', b));
  if ((filters.priceMin || '').trim() !== '') {
    params.set('min', filters.priceMin.trim());
  }
  if ((filters.priceMax || '').trim() !== '') {
    params.set('max', filters.priceMax.trim());
  }
  if (!filters.onlyInStock) {
    params.set('stock', 'all');
  }
  if (sortMode && sortMode !== 'popular') {
    params.set('sort', sortMode);
  }
  if (page > 1) {
    params.set('page', String(page));
  }
  if (openItem) {
    params.set('openItem', openItem);
  }
  return params;
}

function getTokenVariants(token) {
  const variants = [token];
  if (token.length >= 5 && /[а-яё]/i.test(token)) {
    const trimmedSpecial = token.replace(/(ок|ек)$/i, '');
    if (trimmedSpecial.length >= 4 && trimmedSpecial !== token) {
      variants.push(trimmedSpecial);
    }
    const trimmedCommon = token.replace(
      /(овки|евки|иями|ями|ами|ов|ев|ей|ом|ем|ой|ий|ый|ая|ое|ые|ие|ях|ах|[аяоеиыуею])$/i,
      ''
    );
    if (trimmedCommon.length >= 4 && !variants.includes(trimmedCommon)) {
      variants.push(trimmedCommon);
    }
  }
  return variants;
}

function getProductSearchScore(item, rawQuery) {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return 1;

  const tokens = query.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return 1;

  const title = item._titleLower || '';
  const brand = item._brandLower || '';
  const catLabel = item._categoryLabelLower || '';
  const specsText = item._specSearchText || '';

  let score = title.includes(query) ? 100 : 0;

  for (const token of tokens) {
    const variants = getTokenVariants(token);
    const inTitleExact = title.includes(token);
    const inTitleStem =
      !inTitleExact && variants.some((v) => title.includes(v));
    const inBrandOrCat = variants.some(
      (v) => brand.includes(v) || catLabel.includes(v)
    );
    const inSpecs = variants.some((v) => specsText.includes(v));

    if (!inTitleExact && !inTitleStem && !inBrandOrCat && !inSpecs) {
      return 0;
    }

    if (inTitleExact) {
      score += 30;
      if (title.startsWith(token)) score += 20;
    } else if (inTitleStem) {
      score += 22;
    }
    if (inBrandOrCat) score += 12;
    if (inSpecs) score += 6;
  }

  return score;
}

function filterProducts(indexedProducts, searchQuery, filters) {
  const expandedCats = filters.categories.flatMap((c) => c.split(','));
  const rawMin =
    filters.priceMin.trim() !== '' && !Number.isNaN(Number(filters.priceMin))
      ? Math.max(0, Number(filters.priceMin))
      : 0;
  const rawMax =
    filters.priceMax.trim() !== '' && !Number.isNaN(Number(filters.priceMax))
      ? Math.max(0, Number(filters.priceMax))
      : Infinity;
  const minP = Math.min(rawMin, rawMax);
  const maxP = rawMax === Infinity ? Infinity : Math.max(rawMin, rawMax);

  const specEntries = Object.entries(filters.specFilters || {}).filter(
    ([, vals]) => Array.isArray(vals) && vals.length > 0
  );

  const results = [];

  for (const item of indexedProducts) {
    const category = item.category || '';
    const brand = (item.brand || '').trim();
    const price = Number(item.price || 0);
    const inStock = item.stock === true;

    const searchScore = getProductSearchScore(item, searchQuery);
    if (searchScore === 0) continue;

    const matchesCat =
      expandedCats.length === 0 || expandedCats.includes(category);
    if (!matchesCat) continue;

    const matchesBrand =
      filters.brands.length === 0 ||
      filters.brands.some(
        (b) =>
          b !== 'other' &&
          brand.toLowerCase() === b.toLowerCase()
      ) ||
      (filters.brands.includes('other') &&
        (!brand ||
          !MAIN_BRANDS.some(
            (mb) => brand.toLowerCase() === mb.toLowerCase()
          )));
    if (!matchesBrand) continue;

    if (price < minP || price > maxP) continue;
    if (filters.onlyInStock && !inStock) continue;

    if (specEntries.length > 0) {
      const specs = item._specs;
      let matchesSpecs = true;
      for (const [key, selectedVals] of specEntries) {
        const productVal = specs?.get(key) || '';
        if (!selectedVals.includes(productVal)) {
          matchesSpecs = false;
          break;
        }
      }
      if (!matchesSpecs) continue;
    }

    results.push({ item, searchScore });
  }

  return results;
}

function FilterCheckbox({ checked, onChange, label, count, disabled = false }) {
  return (
    <label
      className={`group flex items-center justify-between gap-1.5 py-0.5 text-[0.84rem] leading-snug select-none transition-opacity duration-150 ${
        disabled
          ? 'opacity-45 cursor-not-allowed text-[#68756c] dark:text-[#9cb3a4]'
          : 'text-[#46534a] dark:text-[#dce8e0] hover:text-[#202923] dark:hover:text-white cursor-pointer'
      }`.trim()}
    >
      <span className="flex items-center gap-2 min-w-0">
        <span className="relative inline-flex items-center justify-center shrink-0">
          <input
            type="checkbox"
            checked={checked}
            disabled={disabled}
            onChange={onChange}
            className="peer sr-only"
          />
          <span
            className={`w-4.25 h-4.25 rounded-[5px] border border-[#b9c7bc] dark:border-[#3d5a4a] bg-white dark:bg-[#111a15] transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-[#174d3b]/35 dark:peer-focus-visible:ring-[#e7b34c]/40 peer-checked:bg-[#174d3b] peer-checked:border-[#174d3b] dark:peer-checked:bg-[#e7b34c] dark:peer-checked:border-[#e7b34c] ${
              disabled
                ? ''
                : 'group-hover:border-[#174d3b] dark:group-hover:border-[#e7b34c]'
            }`.trim()}
          />
          <svg
            viewBox="0 0 12 10"
            fill="none"
            className={`w-2.5 h-2.5 absolute pointer-events-none transition-opacity duration-150 ${
              checked ? 'opacity-100' : 'opacity-0'
            } text-white dark:text-[#111a15]`.trim()}
            aria-hidden="true"
          >
            <path
              d="M1.5 5.2L4.4 8L10.5 1.8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span
          className={`min-w-0 ${
            checked ? 'font-semibold text-[#202923] dark:text-white' : ''
          }`.trim()}
        >
          {label}
        </span>
      </span>
      {count !== undefined && (
        <span className="text-[0.72rem] font-semibold text-[#68756c]/80 dark:text-[#9cb3a4] tabular-nums shrink-0">
          {count}
        </span>
      )}
    </label>
  );
}

function FilterSection({ title, isOpen, onToggle, badgeCount = 0, children }) {
  return (
    <div className="border-b border-[#dce4dc] dark:border-[#2f4539] pb-3.5">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-2 py-1 bg-transparent border-0 text-left cursor-pointer group"
      >
        <span className="flex items-center gap-2 font-bold text-[0.9rem] text-[#202923] dark:text-white group-hover:text-[#174d3b] dark:group-hover:text-[#e7b34c] transition-colors duration-150">
          <span>{title}</span>
          {badgeCount > 0 && (
            <span className="inline-flex items-center justify-center min-w-4.5 h-4.5 px-1.5 rounded-full bg-[#174d3b]/12 dark:bg-[#e7b34c]/20 text-[#174d3b] dark:text-[#e7b34c] text-[0.7rem] font-extrabold">
              {badgeCount}
            </span>
          )}
        </span>
        <span
          className={`text-[#68756c] dark:text-[#dce8e0] transition-transform duration-200 ${
            isOpen ? 'rotate-90' : ''
          }`.trim()}
          aria-hidden="true"
        >
          <Icon name="chevron-right" size="sm" />
        </span>
      </button>
      {isOpen && <div className="mt-2.5">{children}</div>}
    </div>
  );
}

function CatalogContent() {
  const {
    cart = [],
    compareItems = [],
    favorites = [],
    recentlyViewed = [],
    onAddToCart,
    onIncrementCart,
    onDecrementCart,
    onToggleCompare,
    onToggleFavorite,
    onViewProduct,
  } = useOutletContext() || {};

  const [searchParams, setSearchParams] = useSearchParams();
  const urlState = useMemo(
    () => parseCatalogUrlState(searchParams),
    [searchParams]
  );

  const appliedFilters = urlState.filters;
  const searchQuery = urlState.query;
  const sortMode = urlState.sortMode;
  const currentPage = urlState.page;
  const openItemParam = urlState.openItem;

  const appliedFiltersKey = useMemo(
    () => JSON.stringify(appliedFilters),
    [appliedFilters]
  );

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [searchFocused, setSearchFocused] = useState(false);
  const [draftFilters, setDraftFilters] = useState(() => appliedFilters);
  const [syncedAppliedKey, setSyncedAppliedKey] = useState(appliedFiltersKey);

  if (syncedAppliedKey !== appliedFiltersKey) {
    setSyncedAppliedKey(appliedFiltersKey);
    setDraftFilters(appliedFilters);
  }

  const [openSections, setOpenSections] = useState({
    category: true,
    brand: true,
    price: true,
  });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [modalProduct, setModalProduct] = useState(null);
  const searchWrapRef = useRef(null);
  const handledOpenItemRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        searchWrapRef.current &&
        !searchWrapRef.current.contains(e.target)
      ) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/products.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : [];
        setProducts(list);

        if (openItemParam && handledOpenItemRef.current !== openItemParam) {
          handledOpenItemRef.current = openItemParam;
          const found = list.find(
            (p) => String(p.id) === String(openItemParam)
          );
          if (found) setModalProduct(found);
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setLoadError(
            'ОШИБКА: Не удалось загрузить базу товаров (products.json).'
          );
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [openItemParam]);

  const indexedProducts = useMemo(
    () =>
      products.map((item) => {
        const specs = extractProductSpecs(item);
        const categoryLabel = getProductCategoryLabel(item.category || '');
        const specText = [...specs.entries()]
          .map(([k, v]) => `${k} ${v}`)
          .join(' ')
          .toLowerCase();
        return {
          ...item,
          _specs: specs,
          _titleLower: (item.title || '').toLowerCase(),
          _brandLower: (item.brand || '').toLowerCase(),
          _categoryLabelLower: categoryLabel.toLowerCase(),
          _specSearchText: specText,
        };
      }),
    [products]
  );

  const activeSubfilterGroups = useMemo(() => {
    const selectedCats = draftFilters.categories.flatMap((c) => c.split(','));
    if (selectedCats.length === 0 || indexedProducts.length === 0) return [];

    const orderedKeys = [];
    const labelsByKey = new Map();

    selectedCats.forEach((cat) => {
      const defs = SMART_SUBFILTERS_BY_CATEGORY[cat];
      if (!defs) return;
      defs.forEach((def) => {
        if (!orderedKeys.includes(def.key)) {
          orderedKeys.push(def.key);
          labelsByKey.set(def.key, def.label);
        } else if (def.key === 'Раздел') {
          labelsByKey.set(def.key, 'Подраздел');
        }
      });
    });

    const catItems = indexedProducts.filter(
      (item) =>
        selectedCats.includes(item.category || '') &&
        (!draftFilters.onlyInStock || item.stock === true)
    );

    const groups = [];
    for (const key of orderedKeys) {
      const distinctValues = new Set();
      catItems.forEach((item) => {
        const val = item._specs?.get(key);
        if (val) distinctValues.add(val);
      });

      if (distinctValues.size >= 2) {
        const otherSpecFilters = {};
        Object.entries(draftFilters.specFilters || {}).forEach(([k, v]) => {
          if (k !== key && Array.isArray(v) && v.length > 0) {
            otherSpecFilters[k] = v;
          }
        });

        const crossFilteredItems = filterProducts(indexedProducts, searchQuery, {
          ...draftFilters,
          specFilters: otherSpecFilters,
        }).map((m) => m.item);

        const dynamicCounts = new Map();
        crossFilteredItems.forEach((item) => {
          const val = item._specs?.get(key);
          if (val) {
            dynamicCounts.set(val, (dynamicCounts.get(val) || 0) + 1);
          }
        });

        const options = [...distinctValues]
          .sort((a, b) => a.localeCompare(b, 'ru', { numeric: true }))
          .map((value) => ({
            value,
            count: dynamicCounts.get(value) || 0,
          }));

        groups.push({
          key,
          label: labelsByKey.get(key) || key,
          options,
        });
      }
    }
    return groups;
  }, [indexedProducts, searchQuery, draftFilters]);

  const categoryCounts = useMemo(() => {
    const baseMatches = filterProducts(indexedProducts, searchQuery, {
      ...draftFilters,
      categories: [],
      specFilters: {},
    }).map((m) => m.item);

    const counts = {};
    CATEGORY_OPTIONS.forEach((opt) => {
      const cats = opt.value.split(',');
      counts[opt.value] = baseMatches.filter((item) =>
        cats.includes(item.category || '')
      ).length;
    });
    return counts;
  }, [indexedProducts, searchQuery, draftFilters]);

  const brandCounts = useMemo(() => {
    const baseMatches = filterProducts(indexedProducts, searchQuery, {
      ...draftFilters,
      brands: [],
    }).map((m) => m.item);

    const counts = { other: 0 };
    BRAND_OPTIONS.forEach((b) => {
      counts[b] = 0;
    });

    baseMatches.forEach((item) => {
      const brand = (item.brand || '').trim().toLowerCase();
      const matchedMain = BRAND_OPTIONS.find((b) => brand === b.toLowerCase());
      if (matchedMain) {
        counts[matchedMain] += 1;
      } else {
        counts.other += 1;
      }
    });

    return counts;
  }, [indexedProducts, searchQuery, draftFilters]);

  const autocompleteSuggestions = useMemo(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) return { items: [], total: 0 };
    const matched = [];
    for (const item of indexedProducts) {
      const score = getProductSearchScore(item, trimmed);
      if (score > 0) {
        matched.push({ item, score });
      }
    }
    matched.sort(
      (a, b) =>
        b.score - a.score ||
        Number(b.item.popular || 0) - Number(a.item.popular || 0)
    );
    return {
      items: matched.slice(0, 6).map((m) => m.item),
      total: matched.length,
    };
  }, [indexedProducts, searchQuery]);

  const draftMatchCount = useMemo(
    () => filterProducts(indexedProducts, searchQuery, draftFilters).length,
    [indexedProducts, searchQuery, draftFilters]
  );

  const filteredProducts = useMemo(() => {
    const matched = filterProducts(indexedProducts, searchQuery, appliedFilters);
    const hasSearch = searchQuery.trim() !== '';
    matched.sort((a, b) => {
      if (sortMode === 'cheap') {
        return Number(a.item.price) - Number(b.item.price);
      }
      if (sortMode === 'expensive') {
        return Number(b.item.price) - Number(a.item.price);
      }
      if (sortMode === 'title') {
        return (a.item.title || '').localeCompare(b.item.title || '', 'ru');
      }
      if (hasSearch && b.searchScore !== a.searchScore) {
        return b.searchScore - a.searchScore;
      }
      return Number(b.item.popular || 0) - Number(a.item.popular || 0);
    });
    return matched.map((m) => m.item);
  }, [indexedProducts, searchQuery, appliedFilters, sortMode]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedItems = filteredProducts.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const toggleCategory = (value) => {
    setDraftFilters((prev) => {
      const nextCategories = prev.categories.includes(value)
        ? prev.categories.filter((v) => v !== value)
        : [...prev.categories, value];

      const expanded = nextCategories.flatMap((c) => c.split(','));
      const allowedKeys = new Set();
      expanded.forEach((cat) => {
        (SMART_SUBFILTERS_BY_CATEGORY[cat] || []).forEach((def) =>
          allowedKeys.add(def.key)
        );
      });

      const nextSpecFilters = {};
      Object.entries(prev.specFilters || {}).forEach(([k, vals]) => {
        if (allowedKeys.has(k) && Array.isArray(vals) && vals.length > 0) {
          nextSpecFilters[k] = vals;
        }
      });

      return {
        ...prev,
        categories: nextCategories,
        specFilters: nextSpecFilters,
      };
    });
  };

  const toggleSpecFilter = (specKey, val) => {
    setDraftFilters((prev) => {
      const current = prev.specFilters?.[specKey] || [];
      const updated = current.includes(val)
        ? current.filter((v) => v !== val)
        : [...current, val];
      const nextSpecs = { ...(prev.specFilters || {}) };
      if (updated.length > 0) {
        nextSpecs[specKey] = updated;
      } else {
        delete nextSpecs[specKey];
      }
      return {
        ...prev,
        specFilters: nextSpecs,
      };
    });
  };

  const toggleBrand = (value) => {
    setDraftFilters((prev) => ({
      ...prev,
      brands: prev.brands.includes(value)
        ? prev.brands.filter((v) => v !== value)
        : [...prev.brands, value],
    }));
  };

  const toggleSection = (key) => {
    setOpenSections((prev) => ({
      ...prev,
      [key]: prev[key] === undefined ? false : !prev[key],
    }));
  };

  const handleApplyFilters = (e) => {
    e.preventDefault();
    setSearchParams(
      buildCatalogSearchParams({
        filters: draftFilters,
        query: searchQuery,
        sortMode,
        page: 1,
      })
    );
    setMobileFiltersOpen(false);
    searchWrapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleReset = () => {
    const emptyFilters = {
      categories: [],
      brands: [],
      priceMin: '',
      priceMax: '',
      onlyInStock: true,
      specFilters: {},
    };
    setDraftFilters(emptyFilters);
    setSearchParams(new URLSearchParams());
  };

  const activeFilterChips = useMemo(() => {
    const chips = [];

    if (searchQuery.trim()) {
      chips.push({
        id: 'search',
        label: `Поиск: «${searchQuery.trim()}»`,
        onRemove: () => {
          setSearchParams(
            buildCatalogSearchParams({
              filters: appliedFilters,
              query: '',
              sortMode,
              page: 1,
            })
          );
        },
      });
    }

    appliedFilters.categories.forEach((catVal) => {
      const option = CATEGORY_OPTIONS.find((o) => o.value === catVal);
      chips.push({
        id: `cat-${catVal}`,
        label: option ? option.label : catVal,
        onRemove: () => {
          const nextCategories = appliedFilters.categories.filter(
            (c) => c !== catVal
          );
          const expanded = nextCategories.flatMap((c) => c.split(','));
          const allowedKeys = new Set();
          expanded.forEach((cat) => {
            (SMART_SUBFILTERS_BY_CATEGORY[cat] || []).forEach((def) =>
              allowedKeys.add(def.key)
            );
          });
          const nextSpecs = {};
          Object.entries(appliedFilters.specFilters || {}).forEach(
            ([k, vals]) => {
              if (allowedKeys.has(k) && vals.length > 0) nextSpecs[k] = vals;
            }
          );
          const nextFilters = {
            ...appliedFilters,
            categories: nextCategories,
            specFilters: nextSpecs,
          };
          setDraftFilters(nextFilters);
          setSearchParams(
            buildCatalogSearchParams({
              filters: nextFilters,
              query: searchQuery,
              sortMode,
              page: 1,
            })
          );
        },
      });
    });

    Object.entries(appliedFilters.specFilters || {}).forEach(
      ([specKey, vals]) => {
        (vals || []).forEach((val) => {
          chips.push({
            id: `spec-${specKey}-${val}`,
            label: `${specKey}: ${val}`,
            onRemove: () => {
              const updated = (
                appliedFilters.specFilters?.[specKey] || []
              ).filter((v) => v !== val);
              const nextSpecs = { ...(appliedFilters.specFilters || {}) };
              if (updated.length > 0) nextSpecs[specKey] = updated;
              else delete nextSpecs[specKey];
              const nextFilters = {
                ...appliedFilters,
                specFilters: nextSpecs,
              };
              setDraftFilters(nextFilters);
              setSearchParams(
                buildCatalogSearchParams({
                  filters: nextFilters,
                  query: searchQuery,
                  sortMode,
                  page: 1,
                })
              );
            },
          });
        });
      }
    );

    appliedFilters.brands.forEach((brandVal) => {
      chips.push({
        id: `brand-${brandVal}`,
        label: brandVal === 'other' ? 'Другие бренды' : brandVal,
        onRemove: () => {
          const nextFilters = {
            ...appliedFilters,
            brands: appliedFilters.brands.filter((b) => b !== brandVal),
          };
          setDraftFilters(nextFilters);
          setSearchParams(
            buildCatalogSearchParams({
              filters: nextFilters,
              query: searchQuery,
              sortMode,
              page: 1,
            })
          );
        },
      });
    });

    if (appliedFilters.priceMin.trim() !== '') {
      chips.push({
        id: 'price-min',
        label: `От ${appliedFilters.priceMin} BYN`,
        onRemove: () => {
          const nextFilters = { ...appliedFilters, priceMin: '' };
          setDraftFilters(nextFilters);
          setSearchParams(
            buildCatalogSearchParams({
              filters: nextFilters,
              query: searchQuery,
              sortMode,
              page: 1,
            })
          );
        },
      });
    }

    if (appliedFilters.priceMax.trim() !== '') {
      chips.push({
        id: 'price-max',
        label: `До ${appliedFilters.priceMax} BYN`,
        onRemove: () => {
          const nextFilters = { ...appliedFilters, priceMax: '' };
          setDraftFilters(nextFilters);
          setSearchParams(
            buildCatalogSearchParams({
              filters: nextFilters,
              query: searchQuery,
              sortMode,
              page: 1,
            })
          );
        },
      });
    }

    if (!appliedFilters.onlyInStock) {
      chips.push({
        id: 'stock-all',
        label: 'Включая под заказ',
        onRemove: () => {
          const nextFilters = { ...appliedFilters, onlyInStock: true };
          setDraftFilters(nextFilters);
          setSearchParams(
            buildCatalogSearchParams({
              filters: nextFilters,
              query: searchQuery,
              sortMode,
              page: 1,
            })
          );
        },
      });
    }

    return chips;
  }, [searchQuery, appliedFilters, sortMode, setSearchParams]);

  const appliedSpecCount = Object.values(
    appliedFilters.specFilters || {}
  ).reduce((sum, arr) => sum + (arr ? arr.length : 0), 0);

  const appliedCount =
    appliedFilters.categories.length +
    appliedSpecCount +
    appliedFilters.brands.length +
    (appliedFilters.priceMin.trim() !== '' ? 1 : 0) +
    (appliedFilters.priceMax.trim() !== '' ? 1 : 0) +
    (!appliedFilters.onlyInStock ? 1 : 0);

  const hasDraftChanges =
    JSON.stringify(draftFilters) !== JSON.stringify(appliedFilters);

  const goToPage = (page) => {
    setSearchParams(
      buildCatalogSearchParams({
        filters: appliedFilters,
        query: searchQuery,
        sortMode,
        page,
      })
    );
    searchWrapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const paginationTokens = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (safePage <= 4) {
      return [1, 2, 3, 4, 5, '...', totalPages];
    }
    if (safePage >= totalPages - 3) {
      return [
        1,
        '...',
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }
    return [1, '...', safePage - 1, safePage, safePage + 1, '...', totalPages];
  }, [totalPages, safePage]);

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

  const handleCloseModal = () => {
    setModalProduct(null);
    handledOpenItemRef.current = null;
    if (openItemParam) {
      const next = new URLSearchParams(searchParams);
      next.delete('openItem');
      setSearchParams(next, { replace: true });
    }
  };

  const priceActiveCount =
    (draftFilters.priceMin.trim() !== '' ? 1 : 0) +
    (draftFilters.priceMax.trim() !== '' ? 1 : 0);

  const draftPriceInvalid =
    draftFilters.priceMin.trim() !== '' &&
    draftFilters.priceMax.trim() !== '' &&
    Number(draftFilters.priceMin) > Number(draftFilters.priceMax);

  const recentViewedPreview = useMemo(() => recentlyViewed.slice(0, 4), [recentlyViewed]);

  return (
    <Section>
      <div className="flex flex-col items-center text-center mb-8">
        <Title level={1} align="center" className="mb-[0.9rem]">
          Каталог рыболовных снастей
        </Title>
        <Text
          variant="muted"
          align="center"
          className="max-w-225 mb-3"
        >
          Используйте поиск и фильтр для подбора удилищ, катушек, приманок и расходников по бренду, категории и бюджету.
        </Text>

        <div
          className="relative w-full max-w-170 mt-4"
          role="search"
          ref={searchWrapRef}
        >
          <input
            type="search"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setSearchFocused(false);
              }
            }}
            onChange={(e) => {
              const nextQuery = e.target.value;
              setSearchParams(
                buildCatalogSearchParams({
                  filters: appliedFilters,
                  query: nextQuery,
                  sortMode,
                  page: 1,
                }),
                { replace: true }
              );
              setSearchFocused(true);
            }}
            placeholder="Поиск снастей по названию, бренду или параметрам"
            aria-label="Поиск товара по каталогу"
            aria-expanded={
              searchFocused && autocompleteSuggestions.items.length > 0
            }
            className="w-full py-[0.85rem] pl-4 pr-11 border border-[#dce4dc] dark:border-[#3d5a4a] rounded-lg bg-white dark:bg-[#111a15] text-[#202923] dark:text-white placeholder:text-[#68756c] dark:placeholder:text-[#dce8e0] text-base shadow-[0_2px_10px_rgba(22,55,39,0.05)] transition-all duration-200 focus:outline-none focus:border-[#174d3b] focus:ring-2 focus:ring-[#174d3b]/25 dark:focus:border-[#e7b34c] dark:focus:ring-[#e7b34c]/30"
          />
          <span
            className="absolute right-[0.9rem] top-1/2 -translate-y-1/2 text-[#68756c] dark:text-[#dce8e0] inline-flex pointer-events-none"
            aria-hidden="true"
          >
            <Icon name="search" size="md" />
          </span>

          {searchFocused &&
            searchQuery.trim().length >= 2 &&
            autocompleteSuggestions.items.length > 0 && (
              <div
                role="listbox"
                aria-label="Быстрые результаты поиска"
                className="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-xl border border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#1b2b23] shadow-[0_14px_34px_rgba(0,0,0,0.16)] overflow-hidden text-left"
              >
                <div className="divide-y divide-[#dce4dc]/70 dark:divide-[#2f4539]">
                  {autocompleteSuggestions.items.map((item) => (
                    <button
                      key={`suggest-${item.id}`}
                      type="button"
                      onClick={() => {
                        setSearchFocused(false);
                        setModalProduct(item);
                      }}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 bg-transparent border-0 text-left cursor-pointer hover:bg-[#f5f7f4] dark:hover:bg-[#22362b] transition-colors"
                    >
                      <div className="w-10 h-10 shrink-0 rounded-md bg-white border border-[#dce4dc] dark:border-[#2f4539] p-1 flex items-center justify-center">
                        <Image
                          src={item.img}
                          alt={item.title}
                          fit="contain"
                          variant="product"
                          className="max-w-full max-h-full"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-[#202923] dark:text-white truncate">
                          {item.title}
                        </div>
                        <div className="text-xs text-[#68756c] dark:text-[#a8b8ae] truncate">
                          {item.brand ? `${item.brand} · ` : ''}
                          {getProductCategoryLabel(item.category)}
                        </div>
                      </div>
                      <div className="text-sm font-extrabold text-[#174d3b] dark:text-[#e7b34c] shrink-0 tabular-nums">
                        {Number(item.price).toFixed(2)} BYN
                      </div>
                    </button>
                  ))}
                </div>
                {autocompleteSuggestions.total >
                  autocompleteSuggestions.items.length && (
                  <button
                    type="button"
                    onClick={() => setSearchFocused(false)}
                    className="w-full px-3.5 py-2 border-t border-[#dce4dc] dark:border-[#2f4539] bg-[#f8faf8] dark:bg-[#16231c] text-xs font-bold text-[#174d3b] dark:text-[#e7b34c] hover:underline cursor-pointer text-center"
                  >
                    Показать все найденные товары (
                    {autocompleteSuggestions.total})
                  </button>
                )}
              </div>
            )}
        </div>
      </div>

      <div className="lg:hidden mb-4">
        <Button
          variant="outline"
          fullWidth
          aria-expanded={mobileFiltersOpen}
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
          className="justify-between!"
        >
          <span className="inline-flex items-center gap-2">
            <Icon name="filter" size="sm" />
            <span>Фильтры подбора</span>
            {appliedCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-[#174d3b] text-white dark:bg-[#e7b34c] dark:text-[#111a15] text-xs font-extrabold">
                {appliedCount}
              </span>
            )}
          </span>
          <span
            className={`transition-transform duration-200 ${
              mobileFiltersOpen ? 'rotate-90' : ''
            }`.trim()}
          >
            <Icon name="chevron-right" size="sm" />
          </span>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[295px_minmax(0,1fr)] items-start gap-6 lg:gap-8 mt-4 lg:mt-7">
        <aside
          className={`${
            mobileFiltersOpen ? 'flex' : 'hidden lg:flex'
          } flex-col rounded-xl bg-white dark:bg-[#1b2b23] border border-[#dce4dc] dark:border-[#2f4539] shadow-[0_1px_3px_rgba(0,0,0,0.06)] lg:sticky lg:top-24 lg:max-h-[calc(100vh-112px)] overflow-hidden`}
          aria-label="Фильтр товаров"
        >
          <div className="hidden lg:flex items-center justify-between gap-2 px-5 pt-4 pb-3 border-b border-[#dce4dc] dark:border-[#2f4539] shrink-0">
            <Title level={2} size="h3" className="text-[1.1rem]!">
              Фильтры подбора
            </Title>
            {appliedCount > 0 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#174d3b]/10 dark:bg-[#e7b34c]/15 text-[#174d3b] dark:text-[#e7b34c] text-xs font-bold">
                Выбрано: {appliedCount}
              </span>
            )}
          </div>

          <form
            className="flex flex-col flex-1 min-h-0"
            onSubmit={handleApplyFilters}
          >
            <div className="filter-scroll flex-1 overflow-y-auto px-5 py-3.5 space-y-3.5">
              <FilterSection
                title="Категория снастей"
                isOpen={openSections.category}
                onToggle={() => toggleSection('category')}
                badgeCount={draftFilters.categories.length}
              >
                <div className="grid gap-1.5">
                  {CATEGORY_OPTIONS.map((opt) => {
                    const checked = draftFilters.categories.includes(opt.value);
                    const count =
                      products.length > 0 ? categoryCounts[opt.value] : undefined;
                    return (
                      <FilterCheckbox
                        key={opt.value}
                        label={opt.label}
                        count={count}
                        checked={checked}
                        disabled={count === 0 && !checked}
                        onChange={() => toggleCategory(opt.value)}
                      />
                    );
                  })}
                </div>
              </FilterSection>

              {activeSubfilterGroups.map((group) => {
                const selectedVals = draftFilters.specFilters?.[group.key] || [];
                const sectionKey = `spec-${group.key}`;
                const isGroupOpen =
                  openSections[sectionKey] === undefined
                    ? true
                    : openSections[sectionKey];
                return (
                  <FilterSection
                    key={sectionKey}
                    title={group.label}
                    isOpen={isGroupOpen}
                    onToggle={() => toggleSection(sectionKey)}
                    badgeCount={selectedVals.length}
                  >
                    <div
                      className={`grid gap-1.5 ${
                        group.key === 'Размер шпули' ? 'grid-cols-2 gap-x-2.5' : ''
                      }`.trim()}
                    >
                      {group.options.map((opt) => {
                        const checked = selectedVals.includes(opt.value);
                        return (
                          <FilterCheckbox
                            key={`${group.key}-${opt.value}`}
                            label={opt.value}
                            count={opt.count}
                            checked={checked}
                            disabled={opt.count === 0 && !checked}
                            onChange={() =>
                              toggleSpecFilter(group.key, opt.value)
                            }
                          />
                        );
                      })}
                    </div>
                  </FilterSection>
                );
              })}

              <FilterSection
                title="Производитель"
                isOpen={openSections.brand}
                onToggle={() => toggleSection('brand')}
                badgeCount={draftFilters.brands.length}
              >
                <div className="grid grid-cols-2 gap-x-2.5 gap-y-1.5">
                  {BRAND_OPTIONS.map((brand) => {
                    const checked = draftFilters.brands.includes(brand);
                    const count =
                      products.length > 0 ? brandCounts[brand] : undefined;
                    return (
                      <FilterCheckbox
                        key={brand}
                        label={brand}
                        count={count}
                        checked={checked}
                        disabled={count === 0 && !checked}
                        onChange={() => toggleBrand(brand)}
                      />
                    );
                  })}
                </div>
                <div className="mt-1.5">
                  {(() => {
                    const checked = draftFilters.brands.includes('other');
                    const count =
                      products.length > 0 ? brandCounts.other : undefined;
                    return (
                      <FilterCheckbox
                        label="Другие бренды"
                        count={count}
                        checked={checked}
                        disabled={count === 0 && !checked}
                        onChange={() => toggleBrand('other')}
                      />
                    );
                  })()}
                </div>
              </FilterSection>

              <FilterSection
                title="Цена (BYN)"
                isOpen={openSections.price}
                onToggle={() => toggleSection('price')}
                badgeCount={priceActiveCount}
              >
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="flex items-center gap-1.5 px-2.5 py-2 border border-[#dce4dc] dark:border-[#3d5a4a] rounded-lg bg-white dark:bg-[#111a15] focus-within:border-[#174d3b] focus-within:ring-2 focus-within:ring-[#174d3b]/20 dark:focus-within:border-[#e7b34c] dark:focus-within:ring-[#e7b34c]/25 transition-all">
                    <span className="text-xs font-semibold text-[#68756c] dark:text-[#9cb3a4] shrink-0">
                      От
                    </span>
                    <input
                      type="number"
                      min="0"
                      max="2000"
                      placeholder="0"
                      aria-label="Цена от (BYN)"
                      value={draftFilters.priceMin}
                      onChange={(e) => {
                        const clean = e.target.value.replace(/[^\d.]/g, '');
                        setDraftFilters((prev) => ({
                          ...prev,
                          priceMin: clean,
                        }));
                      }}
                      className="w-full min-w-0 bg-transparent border-0 p-0 text-sm font-semibold text-[#202923] dark:text-white placeholder:text-[#68756c]/60 dark:placeholder:text-[#9cb3a4]/60 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </label>

                  <label className="flex items-center gap-1.5 px-2.5 py-2 border border-[#dce4dc] dark:border-[#3d5a4a] rounded-lg bg-white dark:bg-[#111a15] focus-within:border-[#174d3b] focus-within:ring-2 focus-within:ring-[#174d3b]/20 dark:focus-within:border-[#e7b34c] dark:focus-within:ring-[#e7b34c]/25 transition-all">
                    <span className="text-xs font-semibold text-[#68756c] dark:text-[#9cb3a4] shrink-0">
                      До
                    </span>
                    <input
                      type="number"
                      min="0"
                      max="2000"
                      placeholder="2000"
                      aria-label="Цена до (BYN)"
                      value={draftFilters.priceMax}
                      onChange={(e) => {
                        const clean = e.target.value.replace(/[^\d.]/g, '');
                        setDraftFilters((prev) => ({
                          ...prev,
                          priceMax: clean,
                        }));
                      }}
                      className="w-full min-w-0 bg-transparent border-0 p-0 text-sm font-semibold text-[#202923] dark:text-white placeholder:text-[#68756c]/60 dark:placeholder:text-[#9cb3a4]/60 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </label>
                </div>
                {draftPriceInvalid && (
                  <p className="mt-2 mb-0 text-xs font-semibold text-[#ef4444]">
                    Минимальная цена больше максимальной ‒ границы будут
                    выровнены автоматически.
                  </p>
                )}
              </FilterSection>

              <div className="pt-0.5">
                <FilterCheckbox
                  label="Только в наличии в Гродно"
                  checked={draftFilters.onlyInStock}
                  onChange={(e) =>
                    setDraftFilters((prev) => ({
                      ...prev,
                      onlyInStock: e.target.checked,
                    }))
                  }
                />
              </div>
            </div>

            <div className="px-5 pt-3 pb-4 border-t border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#1b2b23] grid gap-2 shrink-0">
              <Button type="submit" variant="primary" fullWidth>
                <span>Показать товары</span>
                {!loading && (
                  <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-white/20 text-xs font-extrabold">
                    {draftMatchCount}
                  </span>
                )}
              </Button>
              {(appliedCount > 0 || hasDraftChanges || searchQuery.trim() !== '') && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  fullWidth
                  onClick={handleReset}
                >
                  Сбросить фильтр
                </Button>
              )}
            </div>
          </form>
        </aside>

        <div>
          <div className="flex items-center justify-between flex-wrap gap-4 mb-4 px-5 py-[0.85rem] rounded-xl border border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#1b2b23]">
            <Text variant="muted" className="text-[0.9375rem]!">
              Показано товаров:{' '}
              <strong className="text-[#202923] dark:text-white">
                {filteredProducts.length === 0
                  ? 0
                  : `${startIndex + 1}–${Math.min(
                      startIndex + ITEMS_PER_PAGE,
                      filteredProducts.length
                    )}`}
              </strong>{' '}
              из {filteredProducts.length}
            </Text>

            <div className="flex items-center gap-[0.65rem] text-sm">
              <label
                htmlFor="sort-select"
                className="font-bold text-[#202923] dark:text-white"
              >
                Сортировка:
              </label>
              <select
                id="sort-select"
                value={sortMode}
                onChange={(e) => {
                  setSearchParams(
                    buildCatalogSearchParams({
                      filters: appliedFilters,
                      query: searchQuery,
                      sortMode: e.target.value,
                      page: 1,
                    })
                  );
                }}
                className="px-3 py-2 border border-[#dce4dc] dark:border-[#3d5a4a] rounded-lg bg-white dark:bg-[#111a15] text-[#202923] dark:text-white font-bold"
              >
                <option value="popular">По популярности</option>
                <option value="cheap">Сначала дешевле</option>
                <option value="expensive">Сначала дороже</option>
                <option value="title">По названию (А–Я)</option>
              </select>
            </div>
          </div>

          {activeFilterChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-5">
              {activeFilterChips.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={chip.onRemove}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#174d3b]/10 dark:bg-[#e7b34c]/15 text-[#174d3b] dark:text-[#e7b34c] border border-[#174d3b]/20 dark:border-[#e7b34c]/30 text-xs font-bold cursor-pointer hover:bg-[#174d3b]/20 dark:hover:bg-[#e7b34c]/25 transition-colors"
                >
                  <span>{chip.label}</span>
                  <Icon name="close" size="sm" className="w-3.5! h-3.5!" />
                </button>
              ))}
              {activeFilterChips.length > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="bg-transparent border-0 px-2 py-1 text-xs font-bold text-[#68756c] dark:text-[#dce8e0] hover:text-[#ef4444] cursor-pointer underline"
                >
                  Сбросить все
                </button>
              )}
            </div>
          )}

          {loading && (
            <div className="p-10 rounded-xl border border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#1b2b23]">
              <Text variant="lead" align="center">
                Загружаем каталог товаров...
              </Text>
            </div>
          )}

          {loadError && (
            <div className="p-10 rounded-xl border border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#1b2b23] text-[#ff6b5b] font-bold">
              <Text align="center" className="text-[#ff6b5b]!">
                {loadError}
              </Text>
            </div>
          )}

          {!loading && !loadError && filteredProducts.length === 0 && (
            <div className="p-10 rounded-xl border border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#1b2b23] text-center">
              <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[#174d3b]/10 dark:bg-[#e7b34c]/12 flex items-center justify-center text-[#174d3b] dark:text-[#e7b34c]">
                <Icon name="search" size="md" />
              </div>
              <Title level={3} align="center" className="mb-2">
                По выбранным фильтрам ничего не найдено
              </Title>
              <Text variant="muted" align="center">
                Попробуйте сбросить параметры фильтрации или изменить поисковый запрос.
              </Text>
            </div>
          )}

          {!loading && !loadError && paginatedItems.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
              {paginatedItems.map((item) => {
                const qty = getCartQty(item.id);
                return (
                  <Card
                    key={item.id}
                    variant="product"
                    image={item.img}
                    imageAlt={item.title}
                    title={item.title}
                    titleLevel={2}
                    description={item.shortDesc}
                    price={Number(item.price)}
                    onClick={() => setModalProduct(item)}
                    actions={
                      qty > 0 ? (
                        <div className="flex items-center gap-[0.35rem] bg-[#202923] dark:bg-[#111a15] border border-[#202923] dark:border-[#2f4539] rounded-xl p-[0.15rem] h-10 text-white">
                          <button
                            type="button"
                            className="w-8 h-8 inline-flex items-center justify-center bg-transparent border-0 text-white font-bold cursor-pointer hover:text-[#e7b34c]"
                            onClick={() => onDecrementCart(item.id)}
                            aria-label="Уменьшить"
                          >
                            −
                          </button>
                          <span className="min-w-5 text-center font-bold">
                            {qty}
                          </span>
                          <button
                            type="button"
                            className="w-8 h-8 inline-flex items-center justify-center bg-transparent border-0 text-white font-bold cursor-pointer hover:text-[#e7b34c]"
                            onClick={() => onIncrementCart(item.id)}
                            aria-label="Увеличить"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <Button
                          variant="accent"
                          size="sm"
                          onClick={() => onAddToCart(item)}
                        >
                          В корзину
                        </Button>
                      )
                    }
                  />
                );
              })}
            </div>
          )}

          {totalPages > 1 && (
            <nav
              className="flex items-center justify-center flex-wrap gap-2 mt-10 pt-6 border-t border-[#dce4dc] dark:border-[#2f4539]"
              aria-label="Пагинация каталога"
            >
              <button
                type="button"
                className="inline-flex items-center justify-center min-w-10 h-10 px-3 rounded-lg border border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#1b2b23] text-[#202923] dark:text-white font-bold text-[0.9375rem] cursor-pointer transition-colors duration-200 enabled:hover:border-[#174d3b] enabled:hover:text-[#174d3b] dark:enabled:hover:border-[#e7b34c] dark:enabled:hover:text-[#e7b34c] disabled:opacity-40 disabled:cursor-not-allowed"
                disabled={safePage === 1}
                onClick={() => goToPage(safePage - 1)}
              >
                ← <span className="hidden sm:inline mx-[0.2rem]">Назад</span>
              </button>

              {paginationTokens.map((token, idx) =>
                token === '...' ? (
                  <span
                    key={`dots-${idx}`}
                    className="inline-flex items-center justify-center min-w-8 h-10 font-bold text-[#68756c] dark:text-[#dce8e0] tracking-widest select-none"
                  >
                    ...
                  </span>
                ) : (
                  <button
                    key={token}
                    type="button"
                    onClick={() => goToPage(token)}
                    className={`inline-flex items-center justify-center min-w-10 h-10 px-3 rounded-lg border font-bold text-[0.9375rem] cursor-pointer transition-colors duration-200 ${
                      safePage === token
                        ? 'bg-[#174d3b] border-[#174d3b] text-white dark:bg-[#e7b34c] dark:border-[#e7b34c] dark:text-[#111a15]'
                        : 'border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#1b2b23] text-[#202923] dark:text-white hover:border-[#174d3b] hover:text-[#174d3b] dark:hover:border-[#e7b34c] dark:hover:text-[#e7b34c]'
                    }`.trim()}
                  >
                    {token}
                  </button>
                )
              )}

              <button
                type="button"
                className="inline-flex items-center justify-center min-w-10 h-10 px-3 rounded-lg border border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#1b2b23] text-[#202923] dark:text-white font-bold text-[0.9375rem] cursor-pointer transition-colors duration-200 enabled:hover:border-[#174d3b] enabled:hover:text-[#174d3b] dark:enabled:hover:border-[#e7b34c] dark:enabled:hover:text-[#e7b34c] disabled:opacity-40 disabled:cursor-not-allowed"
                disabled={safePage === totalPages}
                onClick={() => goToPage(safePage + 1)}
              >
                <span className="hidden sm:inline mx-[0.2rem]">Вперед</span> →
              </button>
            </nav>
          )}

          {!loading && !loadError && recentViewedPreview.length > 0 && (
            <div className="mt-10 pt-7 border-t border-[#dce4dc] dark:border-[#2f4539]">
              <h2 className="m-0 mb-4 text-lg font-extrabold text-[#202923] dark:text-white">
                Вы недавно смотрели
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {recentViewedPreview.map((item) => (
                  <button
                    key={`recent-${item.id}`}
                    type="button"
                    onClick={() => setModalProduct(item)}
                    className="group flex flex-col text-left rounded-xl border border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#1b2b23] p-3 hover:border-[#174d3b] dark:hover:border-[#e7b34c] transition-colors cursor-pointer"
                  >
                    <div className="w-full h-24 rounded-lg bg-white border border-[#dce4dc]/60 dark:border-[#2f4539] p-2 mb-2.5 flex items-center justify-center">
                      <Image
                        src={item.img}
                        alt={item.title}
                        fit="contain"
                        variant="product"
                        className="max-w-full max-h-full"
                      />
                    </div>
                    <div className="text-xs font-bold text-[#202923] dark:text-white group-hover:text-[#174d3b] dark:group-hover:text-[#e7b34c] line-clamp-2 mb-1.5 flex-1">
                      {item.title}
                    </div>
                    <div className="text-sm font-extrabold text-[#174d3b] dark:text-[#e7b34c] tabular-nums">
                      {Number(item.price).toFixed(2)} BYN
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <ProductModal
        product={modalProduct}
        cartQty={modalCartQty}
        isCompared={isModalCompared}
        isFavorite={isModalFavorite}
        onClose={handleCloseModal}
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

export function Catalog() {
  return <CatalogContent />;
}

export default Catalog;
