import { useNavigate } from 'react-router';
import Section from '../../components/Section/Section';
import Title from '../../components/Title/Title';
import Text from '../../components/Text/Text';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';

export function NotFound() {
  const navigate = useNavigate();

  return (
    <Section>
      <div className="max-w-xl mx-auto">
        <Card variant="surface" className="text-center">
          <div className="flex flex-col items-center gap-4 py-4">
            <Text variant="badge">Ошибка 404</Text>
            <div className="text-6xl font-extrabold text-[#174d3b] dark:text-[#e7b34c] leading-none">
              404
            </div>
            <Title level={1} size="h2" align="center">
              Страница не найдена
            </Title>
            <Text variant="muted" align="center" className="max-w-md">
              Похоже, эта снасть потерялась в глубинах сети или адрес введён с опечаткой. Вернитесь на главную или загляните в каталог.
            </Text>
            <div className="flex flex-col sm:flex-row gap-3 mt-2 w-full sm:w-auto">
              <Button variant="primary" size="lg" onClick={() => navigate('/')}>
                На главную
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => navigate('/catalog')}
              >
                Перейти в каталог
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </Section>
  );
}

export default NotFound;
