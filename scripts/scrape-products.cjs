const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');

// МАКСИМАЛЬНО РАСШИРЕННЫЙ СПИСОК КАТЕГОРИЙ (55 категорий)
const targetCategories = [
    // Удочки и спиннинги
    { url: 'https://zelenfish.by/udochki-udilishcha/fidera-i-pikera/', type: 'rods', catName: 'Фидерные удилища' },
    { url: 'https://zelenfish.by/udochki-udilishcha/bolonskie-s-kolcami/', type: 'rods', catName: 'Болонские удилища' },
    { url: 'https://zelenfish.by/udochki-udilishcha/matchevye/', type: 'rods', catName: 'Матчевые удилища' },
    { url: 'https://zelenfish.by/udochki-udilishcha/karpovye/', type: 'rods', catName: 'Карповые удилища' },
    { url: 'https://zelenfish.by/spinningi/universalnye/', type: 'rods', catName: 'Спиннинги универсальные' },
    { url: 'https://zelenfish.by/spinningi/ultralayt/', type: 'rods', catName: 'Спиннинги ультралайт' },
    { url: 'https://zelenfish.by/spinningi/dzhigovye/', type: 'rods', catName: 'Джиговые спиннинги' },

    // Катушки
    { url: 'https://zelenfish.by/katushki/bezynercionnye/', type: 'reels', catName: 'Безынерционные катушки' },
    { url: 'https://zelenfish.by/katushki/fidernye-katushki/', type: 'reels', catName: 'Фидерные катушки' },
    { url: 'https://zelenfish.by/katushki/s-baytranerom/', type: 'reels', catName: 'Катушки с байтраннером' },
    { url: 'https://zelenfish.by/katushki/multiplikatornye/', type: 'reels', catName: 'Мультипликаторные катушки' },

    // Лески и шнуры
    { url: 'https://zelenfish.by/leska-pletenka/pletenka/', type: 'lines', catName: 'Плетеные шнуры' },
    { url: 'https://zelenfish.by/leska-pletenka/flyuorokarbonovay/', type: 'lines', catName: 'Флюорокарбон' },
    { url: 'https://zelenfish.by/leska-pletenka/monofilnaya/', type: 'lines', catName: 'Монофильная леска' },

    // Оснастка
    { url: 'https://zelenfish.by/osnastka/kormushki/', type: 'rigs', catName: 'Кормушки' },
    { url: 'https://zelenfish.by/osnastka/poplavki/', type: 'rigs', catName: 'Поплавки' },
    { url: 'https://zelenfish.by/osnastka/kryuchki/', type: 'rigs', catName: 'Крючки' },
    { url: 'https://zelenfish.by/osnastka/gruzila/', type: 'rigs', catName: 'Грузила' },
    { url: 'https://zelenfish.by/osnastka/vertlyugi-karabiny-zastezhki/', type: 'rigs', catName: 'Вертлюги и застежки' },
    { url: 'https://zelenfish.by/osnastka/dzhig-golovki/', type: 'rigs', catName: 'Джиг-головки' },

    // Приманки
    { url: 'https://zelenfish.by/primanki/voblery/', type: 'lures', catName: 'Воблеры' },
    { url: 'https://zelenfish.by/primanki/myagkie-primanki/', type: 'lures', catName: 'Силиконовые приманки' },
    { url: 'https://zelenfish.by/primanki/blesny/', type: 'lures', catName: 'Блесны' },

    // Прикормка
    { url: 'https://zelenfish.by/prikormka-dobavki/letnyaya-prikormka/', type: 'baits', catName: 'Летняя прикормка' },
    { url: 'https://zelenfish.by/zhidkie-aromatizatory/', type: 'baits', catName: 'Жидкие ароматизаторы' },
    { url: 'https://zelenfish.by/prikormka-dobavki/boyly/', type: 'baits', catName: 'Бойлы' },
    { url: 'https://zelenfish.by/prikormka-dobavki/pellets/', type: 'baits', catName: 'Пеллетс' },

    // Аксессуары и хранение
    { url: 'https://zelenfish.by/aksessuary/signalizatory/', type: 'accessories', catName: 'Сигнализаторы' },
    { url: 'https://zelenfish.by/aksessuary/podsacheki/', type: 'accessories', catName: 'Подсачеки' },
    { url: 'https://zelenfish.by/aksessuary/sadki/', type: 'accessories', catName: 'Садки' },
    { url: 'https://zelenfish.by/aksessuary/podstavki-pod-udilishcha/', type: 'accessories', catName: 'Подставки под удилища' },
    { url: 'https://zelenfish.by/aksessuary/instrumenty/', type: 'accessories', catName: 'Рыболовный инструмент' },
    { url: 'https://zelenfish.by/yashiki-chehly-sumki/yashchiki/', type: 'storage', catName: 'Рыболовные ящики' },
    { url: 'https://zelenfish.by/yashiki-chehly-sumki/chehly/', type: 'storage', catName: 'Чехлы для удилищ' },
    { url: 'https://zelenfish.by/yashiki-chehly-sumki/sumki/', type: 'storage', catName: 'Рыболовные сумки' },

    // Одежда и обувь
    { url: 'https://zelenfish.by/odezhda-obuv-letnyaya/kostyumy-plashchi/', type: 'clothes', catName: 'Летние костюмы' },
    { url: 'https://zelenfish.by/odezhda-obuv-letnyaya/obuv-1/', type: 'clothes', catName: 'Летняя обувь' },
    { url: 'https://zelenfish.by/odezhda-obuv-zimnyaya/kostyumy/', type: 'clothes', catName: 'Зимние костюмы' },
    { url: 'https://zelenfish.by/odezhda-obuv-zimnyaya/obuv-2/', type: 'clothes', catName: 'Зимняя обувь' },
    { url: 'https://zelenfish.by/odezhda-obuv-zimnyaya/termobele-1/', type: 'clothes', catName: 'Термобелье' },
    { url: 'https://zelenfish.by/odezhda-obuv-zimnyaya/golovnye-ubory/', type: 'clothes', catName: 'Головные уборы' },
    { url: 'https://zelenfish.by/odezhda-obuv-zimnyaya/perchatki-rukavicy/', type: 'clothes', catName: 'Перчатки и рукавицы' },

    // Зимняя рыбалка
    { url: 'https://zelenfish.by/ledobury/ledobury-772/', type: 'winter', catName: 'Ледобуры' },
    { url: 'https://zelenfish.by/zimnyaya-osnastka/zimnie-udochki/', type: 'winter', catName: 'Зимние удочки' },
    { url: 'https://zelenfish.by/zimnie-primanki/balansiry/', type: 'winter', catName: 'Балансиры' },
    { url: 'https://zelenfish.by/zimnie-primanki/mormyshki/', type: 'winter', catName: 'Мормышки' },
    { url: 'https://zelenfish.by/zimnie-palatki/palatki-770/', type: 'winter', catName: 'Зимние палатки' },
    { url: 'https://zelenfish.by/yashiki-chehly-sumki/yashchiki-zimnie/', type: 'winter', catName: 'Зимние ящики' },

    // Кемпинг, лодки, электроника
    { url: 'https://zelenfish.by/kempingovaya-mebel/stulya-kresla/', type: 'tourism', catName: 'Кемпинговые кресла' },
    { url: 'https://zelenfish.by/kempingovaya-mebel/stoly/', type: 'tourism', catName: 'Кемпинговые столы' },
    { url: 'https://zelenfish.by/turisticheskoe-snaryazhenie/palatki/', type: 'tourism', catName: 'Летние палатки' },
    { url: 'https://zelenfish.by/turisticheskoe-snaryazhenie/spalniki-kovriki/', type: 'tourism', catName: 'Спальные мешки и коврики' },
    { url: 'https://zelenfish.by/posuda-termosy/termosy/', type: 'tourism', catName: 'Термосы' },
    { url: 'https://zelenfish.by/lodki/kolibri/', type: 'boats', catName: 'Лодки ПВХ' },
    { url: 'https://zelenfish.by/eholoty/dlya-lodki/', type: 'electronics', catName: 'Эхолоты' }
];

const stopWords = ['шпуля', 'шпули', 'хлыст', 'вершинка', 'колено', 'запчасть', 'ремонт', 'гайка', 'винт', 'аккумулятор', 'застежка'];
const OUTPUT_PATH = path.resolve(__dirname, '..', 'public', 'products.json');

async function fetchWithRetry(url, retries = 2) {
    for (let i = 0; i < retries; i++) {
        try {
            const response = await axios.get(url, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    'Accept': 'text/html,application/xhtml+xml,application/xml'
                },
                timeout: 5000
            });
            return response.data;
        } catch (error) {
            if (i === retries - 1) throw error;
            await new Promise(r => setTimeout(r, 1000));
        }
    }
}

async function scrapeZelenfish() {
    const allProducts = [];
    const seenTitles = new Set();
    let idCounter = 1;

    // ЖЕСТКИЙ ЛИМИТ: берем только 12 товаров из каждой категории для максимального разнообразия
    const MAX_ITEMS_PER_CATEGORY = 12;

    console.log('🎣 Начинаем ГЛУБОКИЙ сбор РАЗНООБРАЗНОЙ базы товаров...\n');

    for (const cat of targetCategories) {
        console.log(`📂 Сканирую раздел: ${cat.catName}...`);
        let categoryItemsCount = 0;

        for (let page = 1; page <= 2; page++) {
            if (categoryItemsCount >= MAX_ITEMS_PER_CATEGORY) break;

            const pageUrl = `${cat.url}?page=${page}`;

            try {
                const data = await fetchWithRetry(pageUrl);
                const $ = cheerio.load(data);
                const cards = $('.product-layout, .product-thumb, .pr1_product-thumb');
                let itemsOnPage = 0;

                const productLinks = [];
                cards.each((_, el) => {
                    const linkElem = $(el).find('.h4 a, h4 a, .pr1_name_link, .name a').first();
                    const title = linkElem.text().trim();
                    const isJunk = stopWords.some(word => title.toLowerCase().includes(word));

                    let link = linkElem.attr('href');
                    if (link && !link.startsWith('http')) link = 'https://zelenfish.by' + link;

                    if (title && !isJunk && link) {
                        productLinks.push({ el, title, link });
                    }
                });

                for (const item of productLinks) {
                    if (categoryItemsCount >= MAX_ITEMS_PER_CATEGORY) break;

                    const { el, title, link } = item;
                    const priceText = $(el).find('.price, .pr1_price_main, [class*="price_no_format"], .price-new').first().text().trim();
                    let price = 0;
                    if (priceText) {
                        const normalizedPrice = priceText.replace(/\u00a0/g, ' ').replace(/(\d)\s+(?=\d)/g, '$1').replace(',', '.');
                        const match = normalizedPrice.match(/(\d+\.\d+|\d+)/);
                        if (match) price = parseFloat(match[0]);
                    }

                    let imgUrl = $(el).find('.image img').attr('data-src') || $(el).find('.image img').attr('src');
                    if (imgUrl && imgUrl.startsWith('/')) imgUrl = 'https://zelenfish.by' + imgUrl;

                    const titleKey = title.toLowerCase().replace(/\s+/g, ' ');
                    if (price > 0 && imgUrl && !seenTitles.has(titleKey)) {
                        seenTitles.add(titleKey);
                        const words = title.split(' ');
                        let brand = words.length > 1 ? words[1].replace(/,/g, '') : 'FishKA';

                        let fullDesc = '';
                        try {
                            const prodData = await fetchWithRetry(link);
                            const $$ = cheerio.load(prodData);

                            const descHtml = $$('#tab-description').html() || '';
                            const specHtml = $$('#tab-specification').html() || '';
                            let rawHtml = (descHtml + specHtml).trim();

                            if (!rawHtml) {
                                rawHtml = $$('.tab-content').html() || $$('.product-info .description').html() || '';
                            }

                            if (rawHtml) {
                                fullDesc = rawHtml
                                    .replace(/style="[^"]*"/gi, '')
                                    .replace(/<font[^>]*>/gi, '')
                                    .replace(/<\/font>/gi, '')
                                    .replace(/class="[^"]*"/gi, '')
                                    .trim();
                            }

                            const brandCell = $$('tr[itemprop="additionalProperty"]').filter((_, row) => {
                                return $$(row).find('td').first().text().trim() === 'Бренд';
                            }).find('td').eq(1).text().trim();
                            if (brandCell) brand = brandCell;
                        } catch {
                            // Если детальная страница не загрузилась, используем краткое описание ниже
                        }

                        const shortDesc = `Категория: «${cat.catName}». Надежность, качество и продуманная эргономика.`;
                        if (!fullDesc || fullDesc.length < 30) {
                            fullDesc = `<p>Оригинальная модель от бренда ${brand} из категории «${cat.catName}». Отличается высокой надежностью, качественными материалами сборки и продуманной эргономикой. Идеальный выбор как для начинающих, так и для опытных рыболовов.</p>`;
                        }

                        allProducts.push({
                            id: `item-${idCounter++}`,
                            category: cat.type,
                            brand,
                            title,
                            price,
                            stock: true,
                            popular: Math.floor(Math.random() * 100) + 1,
                            img: imgUrl,
                            shortDesc,
                            fullDesc
                        });
                        itemsOnPage++;
                        categoryItemsCount++;
                        process.stdout.write(`\r   ⏳ Спарсено товаров: ${categoryItemsCount}/${MAX_ITEMS_PER_CATEGORY}`);

                        await new Promise(r => setTimeout(r, 400));
                    }
                }

                if (itemsOnPage === 0) break;
            } catch (error) {
                // Игнорируем ошибки 404 - если категории нет на сайте, скрипт просто пойдет к следующей
                if (error.response && error.response.status === 404) break;
            }
        }
        console.log('\n   ✅ Готово!');
    }

    fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(allProducts, null, 2), 'utf-8');
    console.log('\n==========================================');
    console.log(`✅ ПАРСИНГ ЗАВЕРШЕН! Собрано товаров: ${allProducts.length}`);
    console.log(`📁 Файл сохранён: ${OUTPUT_PATH}`);
    console.log('==========================================\n');
}

scrapeZelenfish();
