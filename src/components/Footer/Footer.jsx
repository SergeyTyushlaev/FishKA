import Title from '../Title/Title';
import Text from '../Text/Text';
import Menu from '../Menu/Menu';
import Link from '../Link/Link';
import Icon from '../Icon/Icon';

export function Footer({ menuItems = [] }) {
  return (
    <footer className="pt-12 pb-6 bg-[#153b2e] dark:bg-[#0b120e] dark:border-t dark:border-[#24382d] text-white transition-colors duration-200">
      <div className="w-full max-w-295 mx-auto px-5">
        <div className="grid grid-cols-1 gap-8 lg:flex lg:items-start lg:justify-between lg:gap-10 mb-9">
          <div className="lg:max-w-70">
            <Title level={2} size="h3" inverse className="mb-[0.9rem] text-lg!">
              Fish<span className="text-[#e7b34c]">KA</span>
            </Title>
            <Text variant="footer" className="mb-3">
              Лови момент - остальное за нами!
            </Text>
            <Text variant="footer">
              ИП Карась А.В., УНП 591234567. В Торговом реестре РБ с 14.03.2022 г.
            </Text>
          </div>

          <div className="lg:shrink-0">
            <Title level={2} size="h3" inverse className="mb-[0.9rem] text-lg!">
              Навигация по сайту
            </Title>
            <Menu
              items={menuItems}
              variant="footer"
              ariaLabel="Навигация в подвале"
            />
          </div>

          <div className="lg:shrink-0">
            <Title level={2} size="h3" inverse className="mb-[0.9rem] text-lg!">
              Контакты в Гродно
            </Title>
            <Text variant="footer" className="mb-2 flex items-center gap-2">
              <Icon name="map-pin" size="sm" className="text-[#e7b34c] shrink-0" />
              <span>г. Гродно, ул. Пушкина, д. 67</span>
            </Text>
            <Text variant="footer" className="mb-2 flex items-center gap-2">
              <Icon name="phone" size="sm" className="text-[#e7b34c] shrink-0" />
              <Link href="tel:+375446767676" variant="footer">
                +375 (44) 676-76-76
              </Link>
            </Text>
            <Text variant="footer" className="mb-2 flex items-center gap-2">
              <Icon name="mail" size="sm" className="text-[#e7b34c] shrink-0" />
              <Link href="mailto:info@fishka.by" variant="footer">
                info@fishka.by
              </Link>
            </Text>
            <Text variant="footer" className="mb-2 flex items-center gap-2">
              <Icon name="telegram" size="sm" className="text-[#e7b34c] shrink-0" />
              <span>
                Telegram:{' '}
                <Link
                  href="https://t.me/FishKAshop26_bot"
                  variant="footer"
                  external
                >
                  @FishKAshop26_bot
                </Link>
              </span>
            </Text>
            <Text variant="footer" className="flex items-center gap-2">
              <Icon name="clock" size="sm" className="text-[#e7b34c] shrink-0" />
              <span>Пн–Пт: 09:00–20:00, Сб–Вс: 10:00–18:00</span>
            </Text>
          </div>
        </div>

        <div className="pt-5 border-t border-white/20 dark:border-[#24382d] text-[#d3e0d7] text-[0.8125rem]">
          2026 © FishKA. Все права защищены.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
