import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import Section from '../../components/Section/Section';
import Title from '../../components/Title/Title';
import Text from '../../components/Text/Text';
import Button from '../../components/Button/Button';
import Icon from '../../components/Icon/Icon';
import {
  BELARUS_WATERWAYS,
  COMMERCIAL_MIN_SIZES,
  CORE_RULES_SUMMARY,
  FISH_SPECIES,
  GUIDE_SECTIONS,
  ICE_SAFETY_RULES,
  KIT_RECOMMENDER_OPTIONS,
  RED_BOOK_SPECIES,
  REGIONAL_SPAWNING_BANS,
  SEASON_CALENDAR,
  TACKLE_GUIDES,
  getKitRecommendation,
} from '../../data/fishingGuide';

const VALID_TABS = new Set(GUIDE_SECTIONS.map((s) => s.id));

function FishDetailModal({ fish, onClose, onNavigate }) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const isOpen = Boolean(fish);

  useEffect(() => {
    if (!isOpen) return undefined;
    document.body.classList.add('modal-open');
    const handleKey = (e) => {
      if (e.key === 'Escape') onCloseRef.current?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.classList.remove('modal-open');
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen]);

  if (!fish) return null;

  return (
    <div
      className="fixed inset-0 z-80 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fish-modal-title"
    >
      <div
        className="absolute inset-0 bg-[#0c1a14]/75 backdrop-blur-xs cursor-pointer"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-210 max-h-[90vh] overflow-y-auto bg-white dark:bg-[#1b2b23] border border-[#dce4dc] dark:border-[#2f4539] rounded-2xl shadow-[0_25px_50px_rgba(0,0,0,0.25)] p-5 sm:p-7 md:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть карточку вида"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full border border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#1b2b23] text-[#202923] dark:text-white inline-flex items-center justify-center cursor-pointer transition-colors duration-200 hover:bg-[#174d3b] hover:border-[#174d3b] hover:text-white dark:hover:bg-[#e7b34c] dark:hover:border-[#e7b34c] dark:hover:text-[#111a15]"
        >
          <Icon name="close" size="sm" />
        </button>

        <div className="pr-10">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-block py-[0.25rem] px-3 rounded-full text-xs font-extrabold uppercase tracking-[0.06em] bg-[#174d3b]/10 dark:bg-[#e7b34c]/15 text-[#174d3b] dark:text-[#e7b34c]">
              {fish.groupLabel}
            </span>
            <span className="text-xs italic text-[#68756c] dark:text-[#a8b8ae]">
              {fish.latin}
            </span>
          </div>
          <h2
            id="fish-modal-title"
            className="m-0 text-2xl md:text-[1.75rem] font-extrabold text-[#202923] dark:text-white"
          >
            {fish.name}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5 mb-6 p-4 rounded-xl bg-[#f8faf8] dark:bg-[#14201a] border border-[#dce4dc] dark:border-[#2f4539]">
          <div>
            <div className="text-xs font-semibold text-[#68756c] dark:text-[#a8b8ae]">
              Промысловая мера (РБ)
            </div>
            <div className="text-sm font-extrabold text-[#174d3b] dark:text-[#e7b34c] mt-1 tabular-nums">
              {fish.minSizeCm ? `От ${fish.minSizeCm} см` : 'Не ограничена'}
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold text-[#68756c] dark:text-[#a8b8ae]">
              Обычный вес
            </div>
            <div className="text-sm font-bold text-[#202923] dark:text-white mt-1 tabular-nums">
              {fish.avgWeight}
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold text-[#68756c] dark:text-[#a8b8ae]">
              Сроки запрета
            </div>
            <div className="text-sm font-bold text-[#202923] dark:text-white mt-1 leading-snug">
              {fish.banDates}
            </div>
          </div>
        </div>

        <div className="grid gap-5 text-sm leading-relaxed text-[#202923] dark:text-[#dce8e0]">
          <div>
            <h3 className="m-0 mb-1.5 text-sm font-extrabold uppercase tracking-wide text-[#174d3b] dark:text-[#e7b34c]">
              Где обитает и когда ловится
            </h3>
            <p className="m-0 mb-1.5">
              <strong className="text-[#202923] dark:text-white">Водоёмы:</strong>{' '}
              {fish.habitats}
            </p>
            <p className="m-0 mb-1.5">
              <strong className="text-[#202923] dark:text-white">
                Типичные стоянки:
              </strong>{' '}
              {fish.zones}
            </p>
            {fish.weatherAndTime && (
              <p className="m-0">
                <strong className="text-[#202923] dark:text-white">
                  Погода и время суток:
                </strong>{' '}
                {fish.weatherAndTime}
              </p>
            )}
          </div>

          <div>
            <h3 className="m-0 mb-2 text-sm font-extrabold uppercase tracking-wide text-[#174d3b] dark:text-[#e7b34c]">
              Активность по сезонам
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3 rounded-lg bg-[#f8faf8] dark:bg-[#14201a] border border-[#dce4dc] dark:border-[#2f4539]">
                <strong className="block text-xs text-[#68756c] dark:text-[#a8b8ae] mb-0.5">
                  Весна
                </strong>
                <span>{fish.activityBySeason.spring}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#f8faf8] dark:bg-[#14201a] border border-[#dce4dc] dark:border-[#2f4539]">
                <strong className="block text-xs text-[#68756c] dark:text-[#a8b8ae] mb-0.5">
                  Лето
                </strong>
                <span>{fish.activityBySeason.summer}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#f8faf8] dark:bg-[#14201a] border border-[#dce4dc] dark:border-[#2f4539]">
                <strong className="block text-xs text-[#68756c] dark:text-[#a8b8ae] mb-0.5">
                  Осень
                </strong>
                <span>{fish.activityBySeason.autumn}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#f8faf8] dark:bg-[#14201a] border border-[#dce4dc] dark:border-[#2f4539]">
                <strong className="block text-xs text-[#68756c] dark:text-[#a8b8ae] mb-0.5">
                  Зима
                </strong>
                <span>{fish.activityBySeason.winter}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="m-0 mb-1.5 text-sm font-extrabold uppercase tracking-wide text-[#174d3b] dark:text-[#e7b34c]">
              Снасти и приманки
            </h3>
            <p className="m-0 mb-1.5">{fish.tackleAdvice}</p>
            <p className="m-0">
              <strong className="text-[#202923] dark:text-white">
                Наживки / приманки:
              </strong>{' '}
              {fish.lures}
            </p>
          </div>

          {fish.catalogLinks?.length > 0 && (
            <div className="pt-4 border-t border-[#dce4dc] dark:border-[#2f4539]">
              <div className="text-xs font-bold uppercase tracking-wide text-[#68756c] dark:text-[#a8b8ae] mb-2.5">
                Подобрать в каталоге FishKA
              </div>
              <div className="flex flex-wrap gap-2">
                {fish.catalogLinks.map((lnk) => (
                  <Button
                    key={lnk.href}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      onClose();
                      onNavigate(lnk.href);
                    }}
                  >
                    <span>{lnk.label}</span>
                    <Icon name="arrow-right" size="sm" />
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Guide() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawTab = searchParams.get('tab') || 'fish';
  const activeTab = VALID_TABS.has(rawTab) ? rawTab : 'fish';

  const [fishQuery, setFishQuery] = useState('');
  const [fishGroup, setFishGroup] = useState('all');
  const [selectedFish, setSelectedFish] = useState(null);

  const [kitTarget, setKitTarget] = useState('pike');
  const [kitWater, setKitWater] = useState('river');
  const [kitSeason, setKitSeason] = useState('autumn');

  const handleSelectTab = (tabId) => {
    const next = new URLSearchParams(searchParams);
    if (tabId === 'fish') {
      next.delete('tab');
    } else {
      next.set('tab', tabId);
    }
    setSearchParams(next);
  };

  const filteredFish = useMemo(() => {
    const q = fishQuery.trim().toLowerCase();
    return FISH_SPECIES.filter((item) => {
      if (fishGroup !== 'all' && item.group !== fishGroup) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.latin.toLowerCase().includes(q) ||
        item.habitats.toLowerCase().includes(q) ||
        item.zones.toLowerCase().includes(q) ||
        item.lures.toLowerCase().includes(q)
      );
    });
  }, [fishQuery, fishGroup]);

  const recommendation = useMemo(
    () => getKitRecommendation(kitTarget, kitWater, kitSeason),
    [kitTarget, kitWater, kitSeason]
  );

  return (
    <>
      <Section id="guide">
        <div className="max-w-220 mb-7">
          <Text variant="badge">Справочник рыболова Беларуси</Text>
          <Title level={1} className="my-3">
            База знаний FishKA
          </Title>
          <Text variant="muted">
            Практическая энциклопедия по рыбам и водоёмам Беларуси, разбор
            характеристик снастей и узлов, сезонный подбор комплекта и памятка
            по Правилам любительского рыболовства (Указ № 284).
          </Text>
        </div>

        <nav
          aria-label="Разделы базы знаний"
          className="flex flex-wrap gap-2 pb-5 mb-7 border-b border-[#dce4dc] dark:border-[#2f4539]"
        >
          {GUIDE_SECTIONS.map((sec) => {
            const active = activeTab === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => handleSelectTab(sec.id)}
                className={`px-4 py-2.5 rounded-xl text-sm font-bold border cursor-pointer transition-colors duration-150 ${
                  active
                    ? 'bg-[#174d3b] border-[#174d3b] text-white dark:bg-[#e7b34c] dark:border-[#e7b34c] dark:text-[#111a15]'
                    : 'bg-white dark:bg-[#18261f] border-[#dce4dc] dark:border-[#2f4539] text-[#445249] dark:text-[#dce8e0] hover:border-[#174d3b] dark:hover:border-[#e7b34c]'
                }`.trim()}
              >
                {sec.label}
              </button>
            );
          })}
        </nav>

        {activeTab === 'fish' && (
          <div className="flex flex-col gap-10">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div className="relative w-full sm:max-w-96">
                  <input
                    type="search"
                    value={fishQuery}
                    onChange={(e) => setFishQuery(e.target.value)}
                    placeholder="Найти рыбу, водоём (Неман, Березина...) или приманку"
                    aria-label="Поиск по видам рыб"
                    className="w-full py-2.5 pl-4 pr-10 rounded-lg border border-[#dce4dc] dark:border-[#3d5a4a] bg-white dark:bg-[#111a15] text-[#202923] dark:text-white placeholder:text-[#68756c] dark:placeholder:text-[#9cb3a4] text-sm font-semibold focus:outline-none focus:border-[#174d3b] focus:ring-2 focus:ring-[#174d3b]/25 dark:focus:border-[#e7b34c] dark:focus:ring-[#e7b34c]/30"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#68756c] dark:text-[#a8b8ae] pointer-events-none"
                  >
                    <Icon name="search" size="sm" />
                  </span>
                </div>

                <div className="flex flex-wrap sm:flex-nowrap shrink-0 gap-2">
                  {[
                    { id: 'all', label: `Все виды (${FISH_SPECIES.length})` },
                    { id: 'predator', label: 'Хищные и всеядные' },
                    { id: 'peaceful', label: 'Мирные' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFishGroup(f.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-bold border whitespace-nowrap cursor-pointer transition-colors ${
                        fishGroup === f.id
                          ? 'bg-[#174d3b]/12 border-[#174d3b] text-[#174d3b] dark:bg-[#e7b34c]/18 dark:border-[#e7b34c] dark:text-[#e7b34c]'
                          : 'bg-white dark:bg-[#18261f] border-[#dce4dc] dark:border-[#2f4539] text-[#68756c] dark:text-[#dce8e0]'
                      }`.trim()}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredFish.length === 0 ? (
                <div className="p-8 rounded-xl border border-[#dce4dc] dark:border-[#2f4539] bg-white dark:bg-[#18261f] text-center">
                  <p className="m-0 text-sm text-[#68756c] dark:text-[#a8b8ae]">
                    По запросу «{fishQuery}» виды не найдены. Попробуйте очистить
                    поиск.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredFish.map((fish) => (
                    <article
                      key={fish.id}
                      className="flex flex-col rounded-xl bg-white dark:bg-[#18261f] border border-[#dce4dc] dark:border-[#2f4539] p-5 transition-colors hover:border-[#174d3b] dark:hover:border-[#e7b34c]"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#174d3b]/10 text-[#174d3b] dark:bg-[#e7b34c]/15 dark:text-[#e7b34c]">
                          {fish.groupLabel}
                        </span>
                        <span className="text-xs font-extrabold text-[#202923] dark:text-white tabular-nums">
                          {fish.minSizeCm
                            ? `Мера: ${fish.minSizeCm} см`
                            : 'Без меры'}
                        </span>
                      </div>

                      <h2 className="m-0 text-lg font-extrabold text-[#202923] dark:text-white">
                        {fish.name}
                      </h2>
                      <p className="m-0 mb-3 text-xs italic text-[#68756c] dark:text-[#a8b8ae]">
                        {fish.latin} · {fish.avgWeight}
                      </p>

                      <p className="m-0 mb-2 text-sm text-[#445249] dark:text-[#dce8e0] leading-relaxed">
                        <strong className="text-[#202923] dark:text-white">
                          Где искать:
                        </strong>{' '}
                        {fish.zones}
                      </p>
                      <p className="m-0 mb-4 text-xs text-[#68756c] dark:text-[#a8b8ae] leading-relaxed flex-1">
                        <strong className="text-[#202923] dark:text-white">
                          Водоёмы РБ:
                        </strong>{' '}
                        {fish.habitats}
                      </p>

                      <div className="pt-3 border-t border-[#dce4dc] dark:border-[#2f4539] flex items-center justify-between gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedFish(fish)}
                        >
                          Подробнее о ловле
                        </Button>
                        {fish.catalogLinks?.[0] && (
                          <button
                            type="button"
                            onClick={() => navigate(fish.catalogLinks[0].href)}
                            className="bg-transparent border-0 p-0 text-xs font-bold text-[#174d3b] dark:text-[#e7b34c] hover:underline cursor-pointer inline-flex items-center gap-1"
                          >
                            <span>{fish.catalogLinks[0].label}</span>
                            <Icon name="arrow-right" size="sm" />
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-8 border-t border-[#dce4dc] dark:border-[#2f4539]">
              <h2 className="m-0 mb-1 text-xl font-extrabold text-[#202923] dark:text-white">
                Ключевые водоёмы Беларуси ({BELARUS_WATERWAYS.length})
              </h2>
              <p className="m-0 mb-5 text-sm text-[#68756c] dark:text-[#a8b8ae]">
                Особенности популярных рек и озёр страны и выбор оснастки под
                рельеф и течение.
              </p>

              <div className="divide-y divide-[#dce4dc] dark:divide-[#2f4539] border border-[#dce4dc] dark:border-[#2f4539] rounded-xl bg-white dark:bg-[#18261f]">
                {BELARUS_WATERWAYS.map((w) => (
                  <div
                    key={w.id}
                    className="p-5 grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-3 lg:gap-6 items-start"
                  >
                    <div>
                      <h3 className="m-0 text-base font-extrabold text-[#174d3b] dark:text-[#e7b34c]">
                        {w.name}
                      </h3>
                      <p className="m-0 mt-0.5 text-xs font-semibold text-[#68756c] dark:text-[#a8b8ae]">
                        {w.region}
                      </p>
                    </div>
                    <div className="text-sm text-[#202923] dark:text-[#dce8e0] grid gap-1.5">
                      <p className="m-0">{w.type}.</p>
                      <p className="m-0">
                        <strong>Целевая рыба:</strong> {w.targetFish}.
                      </p>
                      <p className="m-0 text-[#68756c] dark:text-[#a8b8ae]">
                        <strong>Совет по снастям:</strong> {w.tackleNote}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tackle' && (
          <div className="flex flex-col gap-6">
            {TACKLE_GUIDES.map((guide) => (
              <section
                key={guide.id}
                className="min-w-0 rounded-xl bg-white dark:bg-[#18261f] border border-[#dce4dc] dark:border-[#2f4539] p-5 sm:p-7"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div className="min-w-0">
                    <h2 className="m-0 text-xl font-extrabold text-[#202923] dark:text-white">
                      {guide.title}
                    </h2>
                    <p className="m-0 mt-1 text-sm text-[#68756c] dark:text-[#a8b8ae]">
                      {guide.summary}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(guide.catalogHref)}
                  >
                    <span>{guide.catalogLabel}</span>
                    <Icon name="arrow-right" size="sm" />
                  </Button>
                </div>

                {guide.blocks && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 pt-2">
                    {guide.blocks.map((blk) => (
                      <div
                        key={blk.heading}
                        className="p-4 rounded-xl bg-[#f8faf8] dark:bg-[#14201a] border border-[#dce4dc] dark:border-[#2f4539]"
                      >
                        <h3 className="m-0 mb-2.5 text-sm font-extrabold uppercase tracking-wide text-[#174d3b] dark:text-[#e7b34c]">
                          {blk.heading}
                        </h3>
                        <ul className="m-0 pl-4 list-disc text-sm text-[#202923] dark:text-[#dce8e0] grid gap-2 leading-relaxed">
                          {blk.items.map((txt, idx) => (
                            <li key={idx}>{txt}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}

                {guide.table && (
                  <>
                    {/* Мобильный карточный вид для читаемости без горизонтального скролла */}
                    <div className="grid gap-3 mt-3 md:hidden">
                      {guide.table.rows.map((row, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-xl bg-[#f8faf8] dark:bg-[#14201a] border border-[#dce4dc] dark:border-[#2f4539] grid gap-2 text-sm"
                        >
                          <div className="font-extrabold text-base text-[#174d3b] dark:text-[#e7b34c]">
                            {row[0]}
                          </div>
                          <div>
                            <span className="font-bold text-[#202923] dark:text-white">
                              {guide.table.headers[1]}:{' '}
                            </span>
                            <span className="text-[#445249] dark:text-[#dce8e0]">
                              {row[1]}
                            </span>
                          </div>
                          <div>
                            <span className="font-bold text-[#202923] dark:text-white">
                              {guide.table.headers[2]}:{' '}
                            </span>
                            <span className="text-[#445249] dark:text-[#dce8e0]">
                              {row[2]}
                            </span>
                          </div>
                          <div>
                            <span className="font-bold text-[#202923] dark:text-white">
                              {guide.table.headers[3]}:{' '}
                            </span>
                            <span className="text-[#445249] dark:text-[#dce8e0]">
                              {row[3]}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Таблица на планшетах и десктопе */}
                    <div className="hidden md:block overflow-x-auto mt-3 rounded-lg border border-[#dce4dc] dark:border-[#2f4539]">
                      <table className="w-full min-w-160 border-collapse text-sm text-left">
                        <thead>
                          <tr className="bg-[#f5f7f4] dark:bg-[#14201a] border-b border-[#dce4dc] dark:border-[#2f4539]">
                            {guide.table.headers.map((h) => (
                              <th
                                key={h}
                                className="p-3 font-bold text-[#202923] dark:text-white"
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#dce4dc] dark:divide-[#2f4539]">
                          {guide.table.rows.map((row, idx) => (
                            <tr key={idx}>
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`p-3 align-top ${
                                    cIdx === 0
                                      ? 'font-bold text-[#174d3b] dark:text-[#e7b34c]'
                                      : 'text-[#445249] dark:text-[#dce8e0]'
                                  }`.trim()}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </section>
            ))}
          </div>
        )}

        {activeTab === 'seasons' && (
          <div className="flex flex-col gap-9">
            <section className="rounded-xl bg-white dark:bg-[#18261f] border border-[#dce4dc] dark:border-[#2f4539] p-5 sm:p-7">
              <h2 className="m-0 mb-1 text-xl font-extrabold text-[#202923] dark:text-white">
                Интерактивный подбор комплекта
              </h2>
              <p className="m-0 mb-5 text-sm text-[#68756c] dark:text-[#a8b8ae]">
                Выберите любой из {KIT_RECOMMENDER_OPTIONS.targets.length} видов
                рыб, тип водоёма и конкретный сезон — справочник подберёт
                параметры снасти, предупредит о запретах и предложит разделы
                каталога.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="kit-target"
                    className="text-xs font-bold uppercase tracking-wide text-[#68756c] dark:text-[#a8b8ae]"
                  >
                    Целевая рыба ({KIT_RECOMMENDER_OPTIONS.targets.length} видов)
                  </label>
                  <select
                    id="kit-target"
                    value={kitTarget}
                    onChange={(e) => setKitTarget(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-[#dce4dc] dark:border-[#3d5a4a] bg-white dark:bg-[#111a15] text-[#202923] dark:text-white text-sm font-bold"
                  >
                    {KIT_RECOMMENDER_OPTIONS.targets.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="kit-water"
                    className="text-xs font-bold uppercase tracking-wide text-[#68756c] dark:text-[#a8b8ae]"
                  >
                    Водоём
                  </label>
                  <select
                    id="kit-water"
                    value={kitWater}
                    onChange={(e) => setKitWater(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-[#dce4dc] dark:border-[#3d5a4a] bg-white dark:bg-[#111a15] text-[#202923] dark:text-white text-sm font-bold"
                  >
                    {KIT_RECOMMENDER_OPTIONS.waters.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="kit-season"
                    className="text-xs font-bold uppercase tracking-wide text-[#68756c] dark:text-[#a8b8ae]"
                  >
                    Сезон
                  </label>
                  <select
                    id="kit-season"
                    value={kitSeason}
                    onChange={(e) => setKitSeason(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-[#dce4dc] dark:border-[#3d5a4a] bg-white dark:bg-[#111a15] text-[#202923] dark:text-white text-sm font-bold"
                  >
                    {KIT_RECOMMENDER_OPTIONS.seasons.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="p-5 rounded-xl bg-[#f8faf8] dark:bg-[#14201a] border border-[#dce4dc] dark:border-[#2f4539]">
                <h3 className="m-0 mb-3 text-lg font-extrabold text-[#174d3b] dark:text-[#e7b34c] flex items-center gap-2">
                  {recommendation.isNoticeOnly && (
                    <Icon name="shield" size={20} className="shrink-0" />
                  )}
                  <span>{recommendation.title}</span>
                </h3>
                {recommendation.isNoticeOnly ? (
                  <ul className="m-0 pl-5 list-disc grid gap-2 text-sm text-[#445249] dark:text-[#dce8e0]">
                    {recommendation.noticePoints.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                ) : (
                  <dl className="m-0 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                    <div>
                      <dt className="font-bold text-[#202923] dark:text-white">
                        Удилище
                      </dt>
                      <dd className="m-0 mt-0.5 text-[#445249] dark:text-[#dce8e0]">
                        {recommendation.rod}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-bold text-[#202923] dark:text-white">
                        Катушка
                      </dt>
                      <dd className="m-0 mt-0.5 text-[#445249] dark:text-[#dce8e0]">
                        {recommendation.reel}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-bold text-[#202923] dark:text-white">
                        Леска / шнур и поводок
                      </dt>
                      <dd className="m-0 mt-0.5 text-[#445249] dark:text-[#dce8e0]">
                        {recommendation.line}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-bold text-[#202923] dark:text-white">
                        Приманки и наживки
                      </dt>
                      <dd className="m-0 mt-0.5 text-[#445249] dark:text-[#dce8e0]">
                        {recommendation.baits}
                      </dd>
                    </div>
                  </dl>
                )}

                <p className="m-0 mt-4 pt-3 border-t border-[#dce4dc] dark:border-[#2f4539] text-xs font-semibold text-[#68756c] dark:text-[#a8b8ae]">
                  {recommendation.note}
                </p>

                <div className="flex flex-wrap gap-2.5 mt-4">
                  {recommendation.links.map((lnk) => (
                    <Button
                      key={lnk.href}
                      variant="primary"
                      size="sm"
                      onClick={() => navigate(lnk.href)}
                    >
                      <span>{lnk.label}</span>
                      <Icon name="arrow-right" size="sm" />
                    </Button>
                  ))}
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {SEASON_CALENDAR.map((s) => (
                <article
                  key={s.id}
                  className="flex flex-col rounded-xl bg-white dark:bg-[#18261f] border border-[#dce4dc] dark:border-[#2f4539] p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                    <h2 className="m-0 text-xl font-extrabold text-[#202923] dark:text-white">
                      {s.name}
                    </h2>
                    <span className="text-xs font-bold text-[#174d3b] dark:text-[#e7b34c] tabular-nums">
                      {s.months} · {s.waterTemp}
                    </span>
                  </div>

                  <p className="m-0 mb-3 text-sm text-[#445249] dark:text-[#dce8e0] leading-relaxed">
                    {s.summary}
                  </p>
                  <p className="m-0 mb-2 text-sm text-[#445249] dark:text-[#dce8e0] leading-relaxed">
                    <strong className="text-[#202923] dark:text-white">
                      Тактика:
                    </strong>{' '}
                    {s.bestTactics}
                  </p>
                  <p className="m-0 mb-4 text-xs text-[#68756c] dark:text-[#a8b8ae] leading-relaxed flex-1">
                    <strong className="text-[#202923] dark:text-white">
                      Важно по правилам:
                    </strong>{' '}
                    {s.keyRules}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-3 border-t border-[#dce4dc] dark:border-[#2f4539]">
                    {s.recommendedCategories.map((c) => (
                      <Button
                        key={c.href}
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(c.href)}
                      >
                        <span>{c.label}</span>
                        <Icon name="arrow-right" size="sm" />
                      </Button>
                    ))}
                  </div>
                </article>
              ))}
            </div>

            <section className="rounded-xl bg-white dark:bg-[#18261f] border border-[#dce4dc] dark:border-[#2f4539] p-5 sm:p-6">
              <h2 className="m-0 mb-1 text-lg font-extrabold text-[#202923] dark:text-white">
                Памятка по безопасности на зимнем льду
              </h2>
              <p className="m-0 mb-4 text-sm text-[#68756c] dark:text-[#a8b8ae]">
                Ориентиры по толщине ледового покрытия в Беларуси перед выходом
                на рыбалку.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {ICE_SAFETY_RULES.map((item) => (
                  <div
                    key={item.thickness}
                    className="p-4 rounded-xl bg-[#f8faf8] dark:bg-[#14201a] border border-[#dce4dc] dark:border-[#2f4539]"
                  >
                    <div className="text-sm font-extrabold text-[#174d3b] dark:text-[#e7b34c] mb-1 tabular-nums">
                      {item.thickness}
                    </div>
                    <div className="text-xs font-bold text-[#202923] dark:text-white mb-1.5">
                      {item.verdict}
                    </div>
                    <p className="m-0 text-xs text-[#68756c] dark:text-[#a8b8ae] leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'rules' && (
          <div className="flex flex-col gap-8">
            <div className="p-5 rounded-xl bg-[#174d3b]/8 dark:bg-[#e7b34c]/10 border border-[#174d3b]/20 dark:border-[#e7b34c]/30 flex items-start gap-3">
              <Icon
                name="shield"
                size="md"
                className="text-[#174d3b] dark:text-[#e7b34c] shrink-0 mt-0.5"
              />
              <div className="text-sm text-[#202923] dark:text-[#dce8e0] leading-relaxed">
                Сводка составлена по{' '}
                <strong>
                  Правилам любительского рыболовства (Указ Президента Республики
                  Беларусь от 21.07.2021 № 284)
                </strong>{' '}
                и разъяснениям Государственной инспекции охраны животного и
                растительного мира. На арендованных водоёмах и в нацпарках могут
                действовать дополнительные условия путёвки.
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CORE_RULES_SUMMARY.map((rule) => (
                <div
                  key={rule.title}
                  className="rounded-xl bg-white dark:bg-[#18261f] border border-[#dce4dc] dark:border-[#2f4539] p-5"
                >
                  <h2 className="m-0 mb-2 text-base font-extrabold text-[#174d3b] dark:text-[#e7b34c]">
                    {rule.title}
                  </h2>
                  <p className="m-0 text-sm text-[#445249] dark:text-[#dce8e0] leading-relaxed">
                    {rule.text}
                  </p>
                </div>
              ))}
            </div>

            <section className="rounded-xl bg-white dark:bg-[#18261f] border border-[#dce4dc] dark:border-[#2f4539] p-5 sm:p-6">
              <h2 className="m-0 mb-1 text-lg font-extrabold text-[#202923] dark:text-white">
                Промысловая мера рыбы в Беларуси (13 нормируемых видов)
              </h2>
              <p className="m-0 mb-4 text-sm text-[#68756c] dark:text-[#a8b8ae]">
                Измерение проводится от вершины рыла (при закрытом рте) до
                основания средних лучей хвостового плавника. Для леща, карася,
                плотвы, окуня, густеры и уклейки минимальный размер не ограничен.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {COMMERCIAL_MIN_SIZES.map((row) => (
                  <div
                    key={row.species}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-[#f8faf8] dark:bg-[#14201a] border border-[#dce4dc] dark:border-[#2f4539] text-sm"
                  >
                    <span className="font-semibold text-[#202923] dark:text-white">
                      {row.species}
                    </span>
                    <span className="font-extrabold text-[#174d3b] dark:text-[#e7b34c] tabular-nums shrink-0">
                      {row.size}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl bg-white dark:bg-[#18261f] border border-[#dce4dc] dark:border-[#2f4539] p-5 sm:p-6">
              <h2 className="m-0 mb-1 text-lg font-extrabold text-[#202923] dark:text-white">
                Сроки запретов на лов рыбы по областям РБ
              </h2>
              <p className="m-0 mb-4 text-sm text-[#68756c] dark:text-[#a8b8ae]">
                В Гродненской области общий весенний нерестовый запрет действует
                с 1 апреля по 30 мая, а на щуку — с 1 марта по 15 апреля.
              </p>

              {/* Мобильный карточный вид для комфортного чтения без обрезания колонок */}
              <div className="grid gap-3.5 md:hidden">
                {REGIONAL_SPAWNING_BANS.map((row) => (
                  <div
                    key={row.region}
                    className="p-4 rounded-xl bg-[#f8faf8] dark:bg-[#14201a] border border-[#dce4dc] dark:border-[#2f4539] grid gap-2 text-sm"
                  >
                    <div className="font-extrabold text-[#174d3b] dark:text-[#e7b34c] pb-1.5 border-b border-[#dce4dc] dark:border-[#2f4539]">
                      {row.region}
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-[#68756c] dark:text-[#a8b8ae]">
                        Общий нерест:
                      </span>
                      <span className="font-bold text-[#202923] dark:text-white text-right tabular-nums">
                        {row.general}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-[#68756c] dark:text-[#a8b8ae]">
                        Щука:
                      </span>
                      <span className="font-semibold text-[#202923] dark:text-white text-right tabular-nums">
                        {row.pike}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-[#68756c] dark:text-[#a8b8ae]">
                        Судак:
                      </span>
                      <span className="font-semibold text-[#202923] dark:text-white text-right tabular-nums">
                        {row.zander}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-[#68756c] dark:text-[#a8b8ae]">
                        Сом:
                      </span>
                      <span className="font-semibold text-[#202923] dark:text-white text-right tabular-nums">
                        {row.catfish}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-[#68756c] dark:text-[#a8b8ae]">
                        Налим:
                      </span>
                      <span className="font-semibold text-[#202923] dark:text-white text-right tabular-nums">
                        {row.burbot}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Таблица на планшетах и десктопе */}
              <div className="hidden md:block overflow-x-auto rounded-lg border border-[#dce4dc] dark:border-[#2f4539]">
                <table className="w-full min-w-180 border-collapse text-sm text-left">
                  <thead>
                    <tr className="bg-[#f5f7f4] dark:bg-[#14201a] border-b border-[#dce4dc] dark:border-[#2f4539]">
                      <th className="p-3 font-bold text-[#202923] dark:text-white">
                        Регион
                      </th>
                      <th className="p-3 font-bold text-[#202923] dark:text-white">
                        Общий нерест
                      </th>
                      <th className="p-3 font-bold text-[#202923] dark:text-white">
                        Щука
                      </th>
                      <th className="p-3 font-bold text-[#202923] dark:text-white">
                        Судак
                      </th>
                      <th className="p-3 font-bold text-[#202923] dark:text-white">
                        Сом
                      </th>
                      <th className="p-3 font-bold text-[#202923] dark:text-white">
                        Налим
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#dce4dc] dark:divide-[#2f4539]">
                    {REGIONAL_SPAWNING_BANS.map((row) => (
                      <tr key={row.region}>
                        <td className="p-3 font-bold text-[#174d3b] dark:text-[#e7b34c]">
                          {row.region}
                        </td>
                        <td className="p-3 font-semibold text-[#202923] dark:text-white tabular-nums">
                          {row.general}
                        </td>
                        <td className="p-3 text-[#445249] dark:text-[#dce8e0] tabular-nums">
                          {row.pike}
                        </td>
                        <td className="p-3 text-[#445249] dark:text-[#dce8e0] tabular-nums">
                          {row.zander}
                        </td>
                        <td className="p-3 text-[#445249] dark:text-[#dce8e0] tabular-nums">
                          {row.catfish}
                        </td>
                        <td className="p-3 text-[#445249] dark:text-[#dce8e0] tabular-nums">
                          {row.burbot}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded-xl bg-white dark:bg-[#18261f] border border-[#dce4dc] dark:border-[#2f4539] p-5 sm:p-6">
              <h2 className="m-0 mb-1 text-lg font-extrabold text-[#202923] dark:text-white">
                Красная книга РБ и виды под полным запретом
              </h2>
              <p className="m-0 mb-4 text-sm text-[#68756c] dark:text-[#a8b8ae]">
                При случайной поимке эти виды запрещено забирать — рыбу нужно
                незамедлительно отпустить обратно в водоём в живом виде.
              </p>

              <ul className="m-0 pl-5 list-disc grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 text-sm text-[#202923] dark:text-[#dce8e0]">
                {RED_BOOK_SPECIES.map((sp) => (
                  <li key={sp}>{sp}</li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </Section>

      <FishDetailModal
        fish={selectedFish}
        onClose={() => setSelectedFish(null)}
        onNavigate={navigate}
      />
    </>
  );
}

export default Guide;
