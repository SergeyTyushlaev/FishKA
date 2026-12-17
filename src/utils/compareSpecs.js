export const CATEGORY_LABELS = {
  rods: 'Удилища и спиннинги',
  reels: 'Катушки',
  lines: 'Лески и плетёные шнуры',
  lures: 'Приманки',
  rigs: 'Оснастка и расходники',
  baits: 'Прикормка и насадки',
  storage: 'Ящики, чехлы и сумки',
  clothes: 'Одежда и экипировка',
  winter: 'Зимняя рыбалка',
  tourism: 'Туризм и кемпинг',
  boats: 'Лодки ПВХ',
  electronics: 'Эхолоты и электроника',
  accessories: 'Аксессуары',
};

function cleanText(raw) {
  return (raw || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getProductCategoryLabel(product) {
  if (!product) return '';
  if (product.shortDesc) {
    const match = product.shortDesc.match(/Категория:\s*«([^»]+)»/);
    if (match && match[1]) return cleanText(match[1]);
  }
  return CATEGORY_LABELS[product.category] || product.category || 'Снасти';
}

export function extractProductSpecs(product) {
  const specs = new Map();
  if (!product) return specs;

  const html = product.fullDesc || '';

  if (html && typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const propRows = doc.querySelectorAll('tr[itemprop="additionalProperty"]');

    propRows.forEach((row) => {
      const cells = row.querySelectorAll('td');
      if (cells.length >= 2) {
        const key = cleanText(cells[0].textContent);
        const val = cleanText(cells[1].textContent);
        if (key && val) {
          specs.set(key, val);
        }
      }
    });
  } else if (html) {
    const matches = html.matchAll(
      /<tr[^>]*additionalProperty[^>]*>[\s\S]*?<td[^>]*>([\s\S]*?)<\/td>[\s\S]*?<td[^>]*>([\s\S]*?)<\/td>[\s\S]*?<\/tr>/gi
    );
    for (const m of matches) {
      const key = cleanText(m[1].replace(/<[^>]+>/g, ''));
      const val = cleanText(m[2].replace(/<[^>]+>/g, ''));
      if (key && val) specs.set(key, val);
    }
  }

  if (specs.size === 0 && product.shortDesc) {
    const catMatch = product.shortDesc.match(/Категория:\s*«([^»]+)»/);
    if (catMatch && catMatch[1]) {
      specs.set('Раздел', cleanText(catMatch[1]));
    }
  }

  return specs;
}

export function buildComparisonMatrix(products) {
  const criteriaOrder = [];
  const seenKeys = new Set();
  const specsById = new Map();

  for (const product of products) {
    const map = extractProductSpecs(product);
    specsById.set(String(product.id), map);

    for (const key of map.keys()) {
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        criteriaOrder.push(key);
      }
    }
  }

  return { criteriaOrder, specsById };
}

export function cleanProductDescription(html, title) {
  if (!html) return '';
  if (typeof DOMParser === 'undefined') return html;

  const doc = new DOMParser().parseFromString(html, 'text/html');
  const normTitle = cleanText(title).toLowerCase();

  doc.querySelectorAll('h1, h2').forEach((heading) => {
    const text = cleanText(heading.textContent).toLowerCase();
    if (!text || text === normTitle || normTitle.includes(text) || text.includes(normTitle)) {
      heading.remove();
    }
  });

  doc.querySelectorAll('p').forEach((p) => {
    if (!cleanText(p.textContent) && !p.querySelector('img, iframe')) {
      p.remove();
    }
  });

  return doc.body.innerHTML.trim();
}
