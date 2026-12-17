import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import Section from '../../components/Section/Section';
import Title from '../../components/Title/Title';
import Text from '../../components/Text/Text';
import Image from '../../components/Image/Image';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import Icon from '../../components/Icon/Icon';

const POPULAR_CATEGORIES = [
  {
    id: 'rods',
    title: 'Удилища',
    description: 'Спиннинги, фидеры и поплавок',
  },
  {
    id: 'reels',
    title: 'Катушки',
    description: 'Надежные механизмы от Daiwa и Shimano',
  },
  {
    id: 'lures',
    title: 'Приманки и насадки',
    description: 'Воблеры, силикон и бойлы',
  },
];

export function Home() {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const totalSlides = 3;

  useEffect(() => {
    if (isPaused) return undefined;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % totalSlides);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  };

  return (
    <div>
      <section
        className="relative w-full overflow-hidden bg-[url('/images/hero-bg.webp')] bg-cover bg-center bg-no-repeat"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="absolute inset-0 z-0 bg-white/90 dark:bg-[#0c1a14]/85 backdrop-blur-[2px] transition-colors duration-300" />

        <div
          className="relative z-10 flex w-full transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {/* Слайд 1 */}
          <div className="w-full shrink-0 pt-10 pb-13 md:py-16 lg:py-20 flex items-center">
            <div className="w-full max-w-295 mx-auto px-14 sm:px-14 lg:px-16 grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] items-center justify-items-center lg:justify-items-start gap-8 lg:gap-10">
              <div className="flex flex-col items-center lg:items-start text-center lg:text-left w-full max-w-105 lg:max-w-none">
                <Text variant="badge">Рыболовный магазин в Гродно</Text>
                <Title level={1} className="mt-[0.9rem] lg:text-left text-center">
                  Проверенные снасти для ваших лучших трофеев
                </Title>
                <Text
                  variant="lead"
                  className="max-w-135 mt-[0.9rem] text-center lg:text-left"
                >
                  Спиннинги, фидеры, безынерционные катушки и рабочие приманки от мировых брендов.
                </Text>

                <div className="flex flex-col sm:flex-row gap-[0.65rem] w-full sm:w-auto mt-6">
                  <Button
                    variant="accent"
                    size="lg"
                    onClick={() => navigate('/catalog')}
                  >
                    Перейти в каталог
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => navigate('/delivery')}
                  >
                    Условия доставки
                  </Button>
                </div>
              </div>

              <div className="w-full max-w-100 lg:max-w-none">
                <Image
                  src="/images/banner.webp"
                  alt="Рыбалка"
                  loading="eager"
                  variant="hero"
                />
              </div>
            </div>
          </div>

          {/* Слайд 2 */}
          <div className="w-full shrink-0 pt-10 pb-13 md:py-16 lg:py-20 flex items-center">
            <div className="w-full max-w-295 mx-auto px-14 sm:px-14 lg:px-16 flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-8">
              <div className="flex flex-col items-center lg:items-start text-center lg:text-left w-full lg:w-1/2">
                <Text variant="promo-badge">Акция недели</Text>
                <Title
                  level={2}
                  size="h1"
                  className="mt-3 mb-3 text-center lg:text-left"
                >
                  Скидки на модельный ряд Salmo
                </Title>
                <Text
                  variant="muted"
                  className="max-w-100 mb-6 text-center lg:text-left"
                >
                  Обновите свой арсенал к новому сезону. Легендарная карповая серия Sniper Baitfeeder уже в наличии.
                </Text>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => navigate('/catalog?openItem=item-119')}
                >
                  Смотреть новинки
                </Button>
              </div>

              <div className="w-full max-w-85 sm:max-w-97.5 lg:max-w-102.5 lg:transition-transform lg:duration-300 lg:-rotate-2 lg:hover:rotate-0">
                <Card
                  variant="promo"
                  image="https://zelenfish.by/image/cache/catalog/aaatovar/katushki/s-baitranerom/salmo/katushka-salmo-sniper-baitfeeder-4-3000br-3p1rp%282%29-300x300.jpg"
                  imageAlt="Salmo Sniper Baitfeeder 4 6000BR"
                  badge="Salmo"
                  title="Катушка Salmo Sniper Baitfeeder 4 6000BR"
                  oldPrice="104.00 BYN"
                  price={83.3}
                  onClick={() => navigate('/catalog?openItem=item-119')}
                  actions={
                    <span
                      className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#174d3b]/8 dark:bg-white/8 text-[#174d3b] dark:text-white transition-colors duration-200"
                      aria-hidden="true"
                    >
                      <Icon name="arrow-right" size="md" />
                    </span>
                  }
                />
              </div>
            </div>
          </div>

          {/* Слайд 3 */}
          <div className="w-full shrink-0 pt-10 pb-13 md:py-16 lg:py-20 flex items-center">
            <div className="w-full max-w-295 mx-auto px-14 sm:px-14 lg:px-16 flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-8">
              <div className="flex flex-col items-center lg:items-start text-center lg:text-left w-full lg:w-1/2">
                <Text variant="promo-badge-new">Новинка сезона</Text>
                <Title
                  level={2}
                  size="h1"
                  className="mt-3 mb-3 text-center lg:text-left"
                >
                  Рыбалка в тепле и комфорте
                </Title>
                <Text
                  variant="muted"
                  className="max-w-100 mb-6 text-center lg:text-left"
                >
                  Оригинальные костюмы Norfin. Идеальны как самостоятельная одежда прохладным утром или как мощный утеплитель зимой.
                </Text>
                <Button
                  variant="accent"
                  size="lg"
                  onClick={() => navigate('/catalog?openItem=item-358')}
                >
                  Смотреть экипировку
                </Button>
              </div>

              <div className="w-full max-w-85 sm:max-w-97.5 lg:max-w-102.5 lg:transition-transform lg:duration-300 lg:rotate-2 lg:hover:rotate-0">
                <Card
                  variant="promo"
                  image="https://zelenfish.by/image/cache/catalog/aaatovar/zimnaa-odezjda/kostyumi/norfin/kostyum-flisovyj-norfin-alpine-2-black/kostyum-flisovyj-norfin-alpine-2-black%2811%29-300x300.jpg"
                  imageAlt="Norfin Alpine 2 Black"
                  badge="Norfin"
                  title="Костюм флисовый Norfin Alpine 2 Black"
                  price={237.2}
                  onClick={() => navigate('/catalog?openItem=item-358')}
                  actions={
                    <span
                      className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#174d3b]/8 dark:bg-white/8 text-[#174d3b] dark:text-white transition-colors duration-200"
                      aria-hidden="true"
                    >
                      <Icon name="arrow-right" size="md" />
                    </span>
                  }
                />
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="absolute top-1/2 -translate-y-1/2 left-[0.65rem] sm:left-4 z-20 w-9 h-9 md:w-12 md:h-12 border-0 rounded-full bg-[#202923]/12 hover:bg-[#202923]/22 dark:bg-white/20 dark:hover:bg-white/38 text-[#202923] dark:text-white inline-flex items-center justify-center backdrop-blur-xs cursor-pointer transition-colors duration-200"
          onClick={handlePrev}
          aria-label="Предыдущий слайд"
        >
          <Icon name="chevron-left" size="md" />
        </button>
        <button
          type="button"
          className="absolute top-1/2 -translate-y-1/2 right-[0.65rem] sm:right-4 z-20 w-9 h-9 md:w-12 md:h-12 border-0 rounded-full bg-[#202923]/12 hover:bg-[#202923]/22 dark:bg-white/20 dark:hover:bg-white/38 text-[#202923] dark:text-white inline-flex items-center justify-center backdrop-blur-xs cursor-pointer transition-colors duration-200"
          onClick={handleNext}
          aria-label="Следующий слайд"
        >
          <Icon name="chevron-right" size="md" />
        </button>

        <div
          className="absolute bottom-3 md:bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-3"
          role="tablist"
          aria-label="Слайды"
        >
          {[0, 1, 2].map((index) => (
            <button
              key={index}
              type="button"
              role="tab"
              aria-selected={currentSlide === index}
              aria-label={`Слайд ${index + 1}`}
              onClick={() => setCurrentSlide(index)}
              className={`w-[0.7rem] h-[0.7rem] p-0 border-0 rounded-full cursor-pointer transition-colors duration-200 ${
                currentSlide === index
                  ? 'bg-[#e7b34c]'
                  : 'bg-[#202923]/22 dark:bg-white/45'
              }`.trim()}
            />
          ))}
        </div>
      </section>

      <Section title="Популярные категории" align="center">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {POPULAR_CATEGORIES.map((cat) => (
            <Card
              key={cat.id}
              variant="category"
              title={cat.title}
              description={cat.description}
              onClick={() => navigate(`/catalog?category=${cat.id}`)}
            />
          ))}
        </div>
      </Section>
    </div>
  );
}

export default Home;
