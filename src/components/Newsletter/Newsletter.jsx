import { useState } from 'react';
import Section from '../Section/Section';
import Title from '../Title/Title';
import Text from '../Text/Text';
import Button from '../Button/Button';
import Icon from '../Icon/Icon';

const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export function Newsletter({ onNotify }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const val = e.target.value;
    setEmail(val);
    if (error && EMAIL_RE.test(val.trim())) {
      setError('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!EMAIL_RE.test(trimmed)) {
      setError('Введите корректный e-mail (например: angler@mail.by)');
      return;
    }
    setError('');
    setEmail('');
    if (onNotify) {
      onNotify(
        `Спасибо! Мы будем сообщать о новых завозах и скидках на адрес ${trimmed}.`,
        'mail'
      );
    }
  };

  return (
    <Section variant="newsletter">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-6 p-4 lg:px-6 lg:py-4 rounded-2xl bg-white dark:bg-[#1b2b23] border border-[#dce4dc] dark:border-[#2f4539] shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
        <div className="max-w-150">
          <Title level={2} size="h3" className="mb-1 text-lg! flex items-center gap-2">
            <Icon
              name="mail"
              size="md"
              className="text-[#174d3b] dark:text-[#e7b34c] shrink-0"
            />
            <span>Акции и завозы снастей</span>
          </Title>
          <Text variant="muted" className="text-sm!">
            Оставьте e-mail, чтобы первыми узнавать о новых поступлениях и закрытых скидках:
          </Text>
        </div>

        <form className="w-full lg:max-w-110" onSubmit={handleSubmit} noValidate>
          <div className="flex flex-col sm:flex-row sm:items-stretch gap-2.5">
            <input
              type="email"
              value={email}
              onChange={handleChange}
              placeholder="Ваш e-mail (например, fish@mail.by)"
              aria-label="Ваш e-mail для уведомлений о завозах"
              className={`grow w-full px-3.5 py-2 border rounded-[10px] bg-white dark:bg-[#111a15] text-[#202923] dark:text-white placeholder:text-[#68756c] dark:placeholder:text-[#dce8e0] text-sm transition-all duration-200 focus:outline-none focus:border-[#174d3b] focus:ring-2 focus:ring-[#174d3b]/25 dark:focus:border-[#e7b34c] dark:focus:ring-[#e7b34c]/30 ${
                error
                  ? 'border-[#ff6b5b]'
                  : 'border-[#dce4dc] dark:border-[#3d5a4a]'
              }`.trim()}
            />
            <Button type="submit" variant="accent" size="sm" className="px-5! py-2!">
              Отправить
            </Button>
          </div>
          {error && (
            <span className="block mt-[0.45rem] text-[0.78rem] font-bold text-[#ff6b5b]">
              {error}
            </span>
          )}
        </form>
      </div>
    </Section>
  );
}

export default Newsletter;
