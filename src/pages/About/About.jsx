import { useNavigate } from 'react-router';
import Section from '../../components/Section/Section';
import Title from '../../components/Title/Title';
import Text from '../../components/Text/Text';
import Image from '../../components/Image/Image';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import Link from '../../components/Link/Link';
import Icon from '../../components/Icon/Icon';
import Avatar from '../../components/Avatar/Avatar';
import Tooltip from '../../components/Tooltip/Tooltip';

export function About() {
  const navigate = useNavigate();

  return (
    <div>
      <Section>
        <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-8 md:gap-10">
          <div>
            <Text variant="badge">Рыболовный магазин в Гродно</Text>
            <Title level={1} className="my-4">
              О магазине FishKA
            </Title>
            <Text variant="muted" className="mb-[0.85rem]">
              <strong className="text-[#202923] dark:text-white">FishKA</strong> ‒ специализированный магазин рыболовных снастей в Гродно (ул. Пушкина, д. 67). Мы помогаем как начинающим рыболовам, так и опытным спортсменам подобрать сбалансированные спиннинговые и фидерные комплекты.
            </Text>
            <Text variant="muted" className="mb-[1.35rem]">
              В нашем каталоге собраны проверенные удилища, катушки, шнуры и приманки от мировых брендов (Daiwa, Shimano, Favorite, Zemex, Keitech, Salmo, Lucky John), которые стабильно работают на белорусских реках и озёрах.
            </Text>
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/catalog')}
            >
              Перейти к выбору снастей
            </Button>
          </div>

          <Image
            src="/images/ourshop.jpg"
            alt="Интерьер и витрина рыболовного магазина FishKA"
            className="w-full min-h-70 shadow-[0_12px_35px_rgba(0,0,0,0.14)]"
          />
        </div>
      </Section>

      <Section
        id="guarantee"
        title="Обработка заказа и гарантии покупателя"
        subtitle="Мы ценим ваше время перед рыбалкой, поэтому выстроили прозрачный и быстрый процесс обслуживания каждого клиента:"
      >
        <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.65fr] gap-7 items-start">
          <Card variant="surface">
            <Title level={3} className="mb-4">
              Порядок обработки и получения заказа
            </Title>
            <ul className="m-0 p-0 list-none grid gap-4 text-[#202923] dark:text-white">
              <li className="relative pl-6 before:content-['✔'] before:absolute before:left-0 before:top-0 before:text-[#174d3b] dark:before:text-[#e7b34c] before:font-extrabold">
                <strong>Обработка в течение 30 минут:</strong> желаемый товар обрабатывается в течение 30 минут (в рабочее время магазина). Сотрудники компании в ближайшее время связываются с каждым клиентом, уточняют подробности заказа и утверждают его. После этого заказ доставляется в любое удобное для заказчика место.
              </li>
              <li className="relative pl-6 before:content-['✔'] before:absolute before:left-0 before:top-0 before:text-[#174d3b] dark:before:text-[#e7b34c] before:font-extrabold">
                <strong>Бесплатная доставка от 100 рублей:</strong> доставка по городу (Гродно) и почтой бесплатная при заказе на сумму от 100 BYN (при сумме до 100 BYN стоимость доставки составляет 7 BYN). Подробнее можно узнать, посетив специальный раздел{' '}
                <Link href="/delivery">«Доставка и оплата»</Link>.
              </li>
              <li className="relative pl-6 before:content-['✔'] before:absolute before:left-0 before:top-0 before:text-[#174d3b] dark:before:text-[#e7b34c] before:font-extrabold">
                <strong>Доставка день в день:</strong> товар в большинстве случаев доставляется прямо в день заказа (в зависимости от времени оформления заявки и загруженности курьера).
              </li>
              <li className="relative pl-6 before:content-['✔'] before:absolute before:left-0 before:top-0 before:text-[#174d3b] dark:before:text-[#e7b34c] before:font-extrabold">
                <strong>Гарантия возврата 30 дней:</strong> мы предоставляем полную гарантию возврата денег или обмена товара надлежащего качества в течение 30 календарных дней в соответствии с правилами работы магазина.
              </li>
            </ul>
          </Card>

          <Card
            variant="surface"
            className="max-w-lg mx-auto w-full lg:max-w-none lg:mx-0"
          >
            <Title level={3} className="mb-4">
              Документ, подтверждающий факт приобретения товара:
            </Title>
            <div className="p-4.5 text-[0.8125rem] bg-[#fafcfa] dark:bg-[#111a15] text-[#202923] dark:text-white border border-dashed border-[#68756c] dark:border-[#4a6b58] rounded-lg font-mono grid gap-[0.65rem]">
              <p className="m-0 text-center font-bold">
                ИП Карась А.В.
                <br />
                Магазин «FishKA»
                <br />
                г. Гродно, ул. Пушкина, 67
              </p>
              <p className="m-0">
                УНП: 591234567
                <br />
                КАССОВЫЙ ЧЕК № 004821
              </p>
              <hr className="w-full border-0 border-t border-[#dce4dc] dark:border-[#2f4539] m-0" />
              <p className="m-0">
                1. Спиннинг Favorite X1 702MH
                <span className="block text-right mt-1">
                  1 шт. × 185.00 = 185.00 BYN
                </span>
              </p>
              <hr className="w-full border-0 border-t border-[#dce4dc] dark:border-[#2f4539] m-0" />
              <p className="m-0 text-[0.9375rem] font-extrabold text-right">
                ИТОГО: 185.00 BYN
              </p>
              <p className="m-0 text-center font-bold">
                СПАСИБО ЗА ПОКУПКУ!
                <br />
                НИ ХВОСТА, НИ ЧЕШУИ!
              </p>
            </div>
          </Card>
        </div>
      </Section>

      <Section id="contacts" title="Контакты и время работы">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          <Card variant="surface">
            <div className="flex items-center justify-between gap-3 mb-1">
              <Title level={3} className="mb-4 flex items-center gap-2">
                <Icon
                  name="map-pin"
                  size="md"
                  className="text-[#174d3b] dark:text-[#e7b34c] shrink-0"
                />
                <span>Контактная информация</span>
              </Title>
              <Tooltip
                text="Консультант Алексей ‒ на связи ежедневно"
                position="top-end"
              >
                <Avatar name="Алексей" alt="Консультант FishKA" size="md" tabIndex={0} />
              </Tooltip>
            </div>
            <ul className="m-0 p-0 list-none grid gap-3 text-[#202923] dark:text-white">
              <li>
                <strong>Адрес магазина и самовывоза:</strong> г. Гродно, ул. Пушкина, д. 67
              </li>
              <li>
                <strong>Контактный телефон:</strong>{' '}
                <Link href="tel:+375446767676">+375 (44) 676-76-76</Link> (A1 / Viber / Telegram)
              </li>
              <li>
                <strong>Telegram для заказов:</strong>{' '}
                <Link href="https://t.me/FishKAshop26_bot" external>
                  @FishKAshop26_bot
                </Link>
              </li>
              <li>
                <strong>Электронная почта:</strong>{' '}
                <Link href="mailto:info@fishka.by">info@fishka.by</Link>
              </li>
            </ul>
          </Card>

          <Card variant="surface">
            <Title level={3} className="mb-4 flex items-center gap-2">
              <Icon
                name="clock"
                size="md"
                className="text-[#174d3b] dark:text-[#e7b34c] shrink-0"
              />
              <span>Режим работы магазина и приёма заказов</span>
            </Title>
            <ul className="m-0 p-0 list-none grid gap-3 text-[#202923] dark:text-white">
              <li>
                <strong>Понедельник – Пятница:</strong> с 09:00 до 20:00
              </li>
              <li>
                <strong>Суббота – Воскресенье:</strong> с 10:00 до 18:00
              </li>
              <li>
                <strong>Оформление через корзину сайта:</strong> круглосуточно (24/7)
              </li>
              <li>
                <Text variant="small">
                  Заказы, оставленные на сайте в нерабочее время, обрабатываются в первые 30 минут с момента открытия магазина утром.
                </Text>
              </li>
            </ul>
          </Card>
        </div>
      </Section>
    </div>
  );
}

export default About;
