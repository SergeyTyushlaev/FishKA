import { useNavigate } from 'react-router';
import Section from '../../components/Section/Section';
import Title from '../../components/Title/Title';
import Text from '../../components/Text/Text';
import Image from '../../components/Image/Image';
import Button from '../../components/Button/Button';
import Icon from '../../components/Icon/Icon';
import Card from '../../components/Card/Card';

const FAQ_ITEMS = [
  {
    id: 'grodno',
    icon: 'truck',
    defaultOpen: true,
    question: 'Какие способы доставки по Гродно доступны и сколько это стоит?',
    lead: 'Выберите удобный вариант получения по Гродно при подтверждении заказа с нашим менеджером:',
    points: [
      <>
        <strong>Курьером по Гродно:</strong> бесплатно при сумме заказа от 100 BYN. При заказе до 100 BYN стоимость доставки составляет <strong>7 BYN</strong>. В большинстве случаев привозим прямо в день заказа!
      </>,
      <>
        <strong>Самовывоз в Гродно:</strong> бесплатно из нашего розничного магазина по адресу <em>г. Гродно, ул. Пушкина, д. 67</em> (график работы: Пн–Пт: 09:00–20:00, Сб–Вс: 10:00–18:00).
      </>,
    ],
  },
  {
    id: 'belarus',
    icon: 'package',
    defaultOpen: false,
    question: 'Отправляете ли вы заказы по Беларуси («Европочта» и «Белпочта»)?',
    lead: 'Да, мы оперативно отправляем рыболовные снасти по всей территории Республики Беларусь:',
    points: [
      <>
        <strong>Европочта по РБ:</strong> отправка посылок в удобное для вас отделение по Беларуси. Срок доставки составляет 2–3 дня. Стоимость ‒ <strong>7 BYN</strong> при заказе до 100 BYN, а при заказе от 100 BYN ‒ доставка за наш счёт (бесплатно).
      </>,
      <>
        <strong>Белпочта по РБ:</strong> экспресс-доставка посылок в любой населенный пункт Беларуси. Стоимость ‒ <strong>7 BYN</strong> при заказе до 100 BYN, при заказе от 100 BYN ‒ бесплатно.
      </>,
    ],
  },
  {
    id: 'payment',
    icon: 'credit-card',
    defaultOpen: false,
    question: 'Какими способами можно оплатить заказ и выдаётся ли чек?',
    lead: 'Оплата производится исключительно в белорусских рублях (BYN) с обязательной выдачей официального кассового чека:',
    points: [
      <>
        <strong>Наличными или банковской картой:</strong> при получении товара курьеру (через мобильный терминал) или в пункте самовывоза на ул. Пушкина, 67.
      </>,
      <>
        <strong>Через систему «Расчёт» (ЕРИП):</strong> удобная дистанционная оплата с любого интернет-банкинга по номеру вашего заказа.
      </>,
      <>
        <strong>Наложенный платёж:</strong> оплата непосредственно при получении посылки в отделении «Европочты» или «Белпочты».
      </>,
    ],
  },
  {
    id: 'processing',
    icon: 'clock',
    defaultOpen: false,
    question: 'Как происходит оформление, обработка за 30 минут и проверка заказа?',
    lead: 'Весь процесс покупки от выбора снастей до получения разделён на 3 простых этапа:',
    points: [
      <>
        <strong>01. Добавьте снасти в корзину:</strong> выберите товары в каталоге и оформите быструю заявку на сайте или напишите нам напрямую в Telegram <strong>@FishKAshop26</strong>.
      </>,
      <>
        <strong>02. Обработка за 30 минут:</strong> в рабочее время менеджер связывается с вами в течение 30 минут, уточняет детали доставки и резервирует товар на складе.
      </>,
      <>
        <strong>03. Получение и проверка:</strong> осмотрите удилища и катушки при получении, убедитесь в целостности и комплектности и оплатите заказ удобным способом.
      </>,
    ],
  },
];

export function Delivery() {
  const navigate = useNavigate();

  return (
    <Section>
      <div className="max-w-190 mb-9">
        <Text variant="badge">FishKA ‒ оперативно и бережно</Text>
        <Title level={1} className="my-4">
          Доставка и оплата заказов
        </Title>
        <Text variant="muted" className="max-w-170">
          Все удилища перед отправкой проверяются на отсутствие брака и упаковываются в жёсткие картонные тубусы. Доставляем по Гродно в день заказа и отправляем почтой по всей Беларуси.
        </Text>
      </div>

      <section className="mt-3" aria-labelledby="faq-heading">
        <Title level={2} id="faq-heading" className="mb-6">
          Часто задаваемые вопросы
        </Title>

        <div className="grid gap-[0.9rem]">
          {FAQ_ITEMS.map((item) => (
            <details
              key={item.id}
              className="group rounded-xl bg-white dark:bg-[#1b2b23] border border-[#dce4dc] dark:border-[#2f4539] overflow-hidden transition-all duration-200 open:border-[#174d3b] dark:open:border-[#e7b34c] open:shadow-[0_6px_20px_rgba(22,55,39,0.08)]"
              open={item.defaultOpen}
            >
              <summary className="flex items-center gap-[0.9rem] w-full p-4 sm:px-6 sm:py-[1.15rem] cursor-pointer list-none select-none transition-colors duration-200 hover:bg-[#174d3b]/5 dark:hover:bg-white/5 group-open:border-b group-open:border-[#dce4dc] dark:group-open:border-[#2f4539] [&::-webkit-details-marker]:hidden">
                <span
                  className="inline-flex items-center justify-center shrink-0 w-7.5 h-7.5 rounded-lg bg-[#174d3b]/10 dark:bg-white/10 text-[#174d3b] dark:text-[#e7b34c] transition-all duration-200 group-open:bg-[#174d3b] group-open:text-white group-open:rotate-90 dark:group-open:bg-[#e7b34c] dark:group-open:text-[#111a15]"
                  aria-hidden="true"
                >
                  <Icon name="chevron-right" size="sm" />
                </span>
                <span className="inline-flex items-center gap-2.5 text-base sm:text-lg font-bold leading-[1.4] text-[#202923] dark:text-white">
                  <Icon
                    name={item.icon}
                    size="md"
                    className="text-[#174d3b] dark:text-[#e7b34c] shrink-0"
                  />
                  <span>{item.question}</span>
                </span>
              </summary>
              <div className="p-4 pb-5 sm:pt-5 sm:pr-6 sm:pb-6 sm:pl-17 text-[0.9375rem] text-[#202923] dark:text-white">
                <Text className="mb-3">{item.lead}</Text>
                <ul className="mt-3 mb-0 pl-5 list-disc grid gap-[0.65rem]">
                  {item.points.map((point, idx) => (
                    <li key={idx}>{point}</li>
                  ))}
                </ul>
              </div>
            </details>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_0.7fr] gap-7 items-stretch mt-10">
        <Card variant="surface">
          <div className="grid grid-cols-1 md:grid-cols-[230px_1fr] items-center gap-6 md:gap-7">
            <Image
              src="/images/f-dostavka.png"
              alt="Упаковка и доставка рыболовных снастей"
              className="w-full h-45 md:h-41.25"
            />
            <div className="flex flex-col items-start">
              <Title level={2} size="h3" className="mb-3">
                Консультация по пересылке удилищ
              </Title>
              <Text variant="body" className="text-[0.9375rem]! mb-5">
                Переживаете за сохранность снастей при пересылке? Наш магазин бережно относится к каждой детали и гарантирует надежную упаковку любого заказа. Свяжитесь с нами по телефону <strong>+375 (44) 676-76-76</strong> ‒ мы поможем определиться с выбором транспортной компании, подскажем стоимость и организуем отправку в день заказа.
              </Text>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/about#guarantee')}
              >
                Подробнее о правилах обработки и возврата
              </Button>
            </div>
          </div>
        </Card>

        <Card variant="surface">
          <div className="flex flex-col justify-between h-full gap-4">
            <div>
              <Title level={3} className="mb-3 flex items-center gap-2">
                <Icon
                  name="info"
                  size="md"
                  className="text-[#174d3b] dark:text-[#e7b34c] shrink-0"
                />
                <span>Памятка покупателю</span>
              </Title>
              <ul className="m-0 p-0 list-none grid gap-[0.65rem] text-sm text-[#202923] dark:text-white">
                <li>
                  <strong>Стоимость доставки:</strong> бесплатно от 100 BYN (до 100 BYN ‒ 7 BYN курьером или почтой).
                </li>
                <li>
                  <strong>Подтверждение заказа:</strong> звонок менеджера и бронь снастей в течение 30 минут.
                </li>
                <li>
                  <strong>Гарантия возврата:</strong> 30 дней на обмен или возврат при сохранении товарного вида и чека.
                </li>
              </ul>
            </div>

            <Button
              variant="outline"
              fullWidth
              onClick={() => navigate('/catalog')}
            >
              Перейти к покупкам
            </Button>
          </div>
        </Card>
      </div>
    </Section>
  );
}

export default Delivery;
