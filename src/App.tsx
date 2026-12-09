import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';
import type { Feature, Geometry } from 'geojson';
import { projectMapPoints } from './data/projectMapPoints';
import './App.css';

gsap.registerPlugin(ScrollTrigger);

const img = (name: string) => `${import.meta.env.BASE_URL}assets/${name}`;
const sections = [
  ['about', 'О компании'], ['attractions', 'Аттракционы'], ['news', 'Новости'],
  ['geography', 'География проектов'], ['production', 'Производство'],
  ['partners', 'Партнёры'], ['parks', 'Парковые проекты'], ['contacts', 'Контакты'],
] as const;
const headerSections = [sections[0], sections[1], sections[4], sections[7]] as const;
const homeHref = import.meta.env.BASE_URL;
const usefulHref = `${homeHref}?page=poleznoe`;
const fiberglassHref = `${homeHref}?page=stekloplastik`;
const newsHref = `${homeHref}?page=novosti`;
const companyHref = `${homeHref}?page=about`;
const attractionCategories = [
  { slug: 'attraction-child', title: 'Детские аттракционы', icon: 'child', description: 'Аттракционы для юных гостей парка и их первого знакомства с яркими впечатлениями.' },
  { slug: 'attraction-family', title: 'Семейные аттракционы', icon: 'family', description: 'Форматы, которые помогают гостям разного возраста отдыхать вместе.' },
  { slug: 'attraction-extreme', title: 'Экстремальные аттракционы', icon: 'extreme', description: 'Динамичные аттракционы для тех, кто ищет скорость, высоту и сильные эмоции.' },
  { slug: 'attraction-sightseeing', title: 'Обзорные аттракционы', icon: 'view', description: 'Аттракционы, с которых можно увидеть парк с высоты и посмотреть на него по-новому.' },
] as const;

type Attraction = { slug: string; title: string; image: string; note: string; categories: string[] };
const attractions: Attraction[] = [
  { slug: 'ferris-wheel', title: 'Колесо обозрения', image: 'ride-ferris-wheel.jpg', note: 'Архитектурная доминанта и панорамный маршрут для гостей парка.', categories: ['attraction-family', 'attraction-sightseeing'] },
  { slug: 'autodrom', title: 'Автодром', image: 'ride-autodrom.jpg', note: 'Классический формат для совместного отдыха и повторных заездов.', categories: ['attraction-child', 'attraction-family'] },
  { slug: 'swings-360', title: 'Качели с переворотом 360', image: 'ride-360-swings.jpg', note: 'Аттракцион с полным переворотом и выразительным силуэтом.', categories: ['attraction-extreme'] },
  { slug: 'chain-carousel-lift', title: 'Цепочная карусель с подъёмом', image: 'ride-chain-lift.jpg', note: 'Высотный формат цепочной карусели.', categories: ['attraction-family', 'attraction-extreme', 'attraction-sightseeing'] },
  { slug: 'observation-tower', title: 'Обзорная башня', image: 'ride-observation-tower.jpg', note: 'Вертикальный маршрут с видом на территорию парка.', categories: ['attraction-family', 'attraction-sightseeing'] },
  { slug: 'saucer', title: 'Тарелка', image: 'saucer-hero.jpg', note: 'Аттракцион с круговым движением.', categories: ['attraction-family', 'attraction-extreme'] },
  { slug: 'tilting-chain-carousel', title: 'Цепочная карусель с наклоном', image: 'tilting-carousel-hero.jpg', note: 'Цепочная карусель с наклоняемой конструкцией.', categories: ['attraction-child', 'attraction-family'] },
  { slug: 'roller-coaster', title: 'Катальные горы', image: 'roller-coaster-hero.jpg', note: 'Американские горки с конфигурацией трассы и уровнем динамики под задачу парка.', categories: ['attraction-family', 'attraction-extreme'] },
  { slug: 'cosmonaut', title: 'Космонавт', image: 'cosmonaut-hero.jpg', note: 'Экстремальный аттракцион с вращающимися кабинами, полными переворотами и плавными покачиваниями.', categories: ['attraction-extreme'] },
  { slug: 'ship-swing', title: 'Качели Корабль', image: 'ship-swing-hero.jpg', note: 'Семейный маятниковый аттракцион с тематическим оформлением и несколькими вариантами вместимости.', categories: ['attraction-family'] },
  { slug: 'bench', title: 'Лавочка', image: 'bench-hero.jpg', note: 'Универсальный семейный аттракцион с посадочными местами в один ряд, тематическим оформлением и яркой подсветкой.', categories: ['attraction-family'] },
  { slug: 'top-spin', title: 'Топ Спин', image: 'top-spin-hero.jpg', note: 'Экстремальные качели с полным переворотом пассажирского блока на 360°.', categories: ['attraction-extreme'] },
];

const news = [
  { date: '30 октября 2026', title: 'Гигантские качели 360 отправились в парк Кирова', text: 'Аттракцион изготовлен и направляется к месту установки; впереди монтаж, испытания и подготовка к запуску.', image: 'качели-с-переворотом-360.jpg', url: 'https://gorkiland.ru/novosti' },
  { date: '12 августа 2026', title: 'В парке «Сказочный бор» открылся «Колобок»', text: 'В Химках состоялось открытие экстремального аттракциона производства ГоркиLand.', image: 'news-boys.jpg', url: 'https://gorkiland.ru/novosti' },
  { date: '20 июня 2026', title: 'В парке «Орион» на ВДНХ открылись новые аттракционы', text: 'Команда ГоркиLand произвела и установила новые аттракционы для тематического парка.', image: 'news-event.png', url: 'https://gorkiland.ru/novosti' },
];

const projects = [
  { city: 'Владивосток', park: 'Минный городок', detail: 'Колесо обозрения · 55 м · открыто в 2026', coords: [131.8855, 43.1155], image: 'колесо-обозрения.jpg' },
  { city: 'Москва', park: 'Орион · ВДНХ', detail: 'Гигантские качели 360° · Цепочная карусель', coords: [37.64, 55.83], image: 'цепочная-карусель.jpg' },
  { city: 'Химки', park: 'Сказочный бор', detail: 'Семейный аттракцион «Колобок»', coords: [37.43, 55.89], image: 'project-kolobok.jpg' },
  { city: 'Москва', park: 'Парк «Сказка»', detail: 'Колесо обозрения · 50 м', coords: [37.41, 55.69], image: 'колесо-обозрения.jpg' },
  { city: 'Киров', park: 'Новый проект', detail: 'Гигантские качели 360° · готов к установке', coords: [49.66, 58.60], image: 'качели-с-переворотом-360.jpg' },
  { city: 'Губаха', park: 'Кластер Губаха', detail: 'Обзорная башня · проект', coords: [57.55, 58.84], image: 'обзорная-башня.jpg' },
];

const partners = ['ParkSeason Expo', 'Парк «Орион», ВДНХ', 'Парк «Сказочный бор»', 'Парк «Минный городок»', 'РАППА', 'САПИР', 'Парки Ижевска', 'Парк «Сказка»', 'Парк Горького', 'Сити Молл', 'Парковая инфраструктура', '«Седьмое небо»'];

const usefulArticles = [
  { category: 'Выбор и покупка', title: 'Гигантские качели для парков развлечений: как выбрать аттракцион', text: 'Как оценить формат и потенциал зрелищного аттракциона для парка.', image: '', href: 'https://gorkiland.ru/poleznoe/gigantskie-kacheli-dlya-parkov-razvlecheniy-kak-vybrat-attrakcion' },
  { category: 'Аттракционы', title: 'Семейные и экстремальные аттракционы: в чём разница и почему парку нужны обе категории', text: 'Как категории аттракционов отвечают на запросы разных гостей.', image: '', href: 'https://gorkiland.ru/poleznoe/semeynyye_i_ekstremalnyye_attraktsiony' },
  { category: 'Выбор и покупка', title: 'Новый или б/у аттракцион: что выгоднее купить для парка', text: 'Сравниваем варианты покупки и расходы, связанные с дальнейшей эксплуатацией.', image: '', href: 'https://gorkiland.ru/poleznoe/chto_vygodnee_kupit' },
  { category: 'Проекты и индустрия', title: 'Обзорная башня для кластера Губаха', text: 'Проект башни кругового обзора для паркового кластера: от идеи до реализации.', image: 'обзорная-башня.jpg', href: 'https://gorkiland.ru/poleznoe/obzornaya-bashnya-gubaha-proekt' },
  { category: 'Выбор и покупка', title: 'Колесо обозрения: как выбрать для парка или городской площадки', text: 'Разбираем высоту, тип кабин и вопросы, которые важно обсудить с производителем.', image: 'колесо-обозрения-2.jpg', href: 'https://gorkiland.ru/poleznoe/koleso-obozreniya-kupit-dlya-parka-ili-gorodskoy-ploshchadki' },
  { category: 'Производство и технологии', title: 'Стеклопластик в производстве аттракционов и арт-объектов', text: 'Как материал помогает создавать выразительный облик парка и сложные декоративные формы.', image: '', href: 'https://gorkiland.ru/poleznoe/proizvodstvo_iz_stekloplastika' },
  { category: 'Аттракционы', title: 'Космонавт: эмоционально насыщенный аттракцион для парка', text: 'О том, как зрелищные аттракционы становятся магнитом для посетителей.', image: '', href: 'https://gorkiland.ru/poleznoe/attrakcion-kosmonavt-ekstremalnye-vpechatleniya' },
  { category: 'Аттракционы', title: 'Тарелка: зрелищная карусель для парка', text: 'Принцип движения, особенности выбора и возможности интеграции в парк.', image: '', href: 'https://gorkiland.ru/attraktsion-tarelka-zrelishchnaya-karusel-dlya-parka' },
  { category: 'Проекты и индустрия', title: 'РАППА ЭКСПО 2026: главные тренды индустрии', text: 'Материал о выставке и направлениях развития индустрии развлечений.', image: '', href: 'https://gorkiland.ru/raapaexpo' },
  { category: 'Выбор и покупка', title: 'Как купить аттракцион для парка: руководство для владельцев и инвесторов', text: 'Ключевые ориентиры при выборе производителя и подготовке к покупке.', image: '', href: 'https://gorkiland.ru/poleznoe/kak-kupit-attrakcion-dlya-parka' },
  { category: 'Аттракционы', title: 'Автодром для парка развлечений', text: 'Что учитывать при выборе семейного аттракциона для парка.', image: 'автодром.jpg', href: 'https://gorkiland.ru/avtodrom_pribylnyy_semeynyy_attraktsion' },
  { category: 'Проекты и индустрия', title: 'Какие аттракционы выбирают для современных парков', text: 'Классические форматы и новые решения для парков развлечений.', image: '', href: 'https://gorkiland.ru/classic_attraction' },
  { category: 'Выбор и покупка', title: 'Самое большое колесо обозрения в мире', text: 'Рекорды, технологии и перспективы больших обзорных аттракционов.', image: 'колесо-обозрения.jpg', href: 'https://gorkiland.ru/poleznoe/the_largest_ferris_wheel' },
];

function Icon({ name }: { name: 'arrow' | 'search' | 'menu' | 'close' | 'pin' }) {
  const common = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const };
  if (name === 'arrow') return <svg {...common}><path d="M4 12h15M13 5l7 7-7 7" /></svg>;
  if (name === 'search') return <svg {...common}><circle cx="10.8" cy="10.8" r="6.3"/><path d="m16 16 4 4"/></svg>;
  if (name === 'pin') return <svg {...common}><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/></svg>;
  if (name === 'close') return <svg {...common}><path d="m6 6 12 12M18 6 6 18"/></svg>;
  return <svg {...common}><path d="M4 7h16M4 12h16M4 17h16"/></svg>;
}

function Header({ page = 'home' }: { page?: 'home' | 'useful' | 'fiberglass' | 'news' | 'company' }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState('');
  const [lang, setLang] = useState<'RU' | 'EN'>('RU');
  const submitSearch = (e: React.FormEvent) => { e.preventDefault(); if (query.toLowerCase().includes('полез')) { window.location.href = usefulHref; return; } if (query.toLowerCase().includes('стеклопласт')) { window.location.href = fiberglassHref; return; } const match = sections.find(([, label]) => label.toLowerCase().includes(query.toLowerCase())); if (match) { if (page !== 'home') window.location.href = `${homeHref}#${match[0]}`; else document.getElementById(match[0])?.scrollIntoView({ behavior: 'smooth' }); } };
  return <header className="site-header"><a className="skip-link" href="#main">Перейти к содержанию</a><nav className="nav-pill" aria-label="Основная навигация">
    <a className="nav-logo" href={page !== 'home' ? `${homeHref}#top` : '#top'} aria-label="ГоркиLand — на главную"><img src={img('gorkiland-logo.svg')} alt="ГоркиLand" /></a>
    <div className="nav-tools"><button className="icon-button search-button" aria-label="Поиск по сайту" aria-expanded={search} onClick={() => setSearch(current => { if (!current) setOpen(false); return !current; })}><Icon name="search" /></button><button className="icon-button mobile-menu" aria-label={open ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={open} onClick={() => setOpen(current => { if (!current) setSearch(false); return !current; })}><Icon name={open ? 'close' : 'menu'} /></button><span className="nav-divider"/><div className="language-switch" aria-label="Выбор языка"><button className={`lang-button ${lang === 'RU' ? 'active' : ''}`} aria-pressed={lang === 'RU'} onClick={() => setLang('RU')}>RU</button><span aria-hidden="true">/</span><button className={`lang-button ${lang === 'EN' ? 'active' : ''}`} aria-label="English version coming soon" aria-pressed={lang === 'EN'} onClick={() => setLang('EN')}>EN</button></div></div>
    <div className={`nav-links ${open ? 'is-open' : ''}`} aria-hidden={!open}>{headerSections.map(([id, label]) => <a key={id} href={page !== 'home' ? `${homeHref}#${id}` : `#${id}`} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>{label}</a>)}<a className="useful-nav-link" href={usefulHref} aria-current={page === 'useful' ? 'page' : undefined} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>Полезное</a><a className="fiberglass-nav-link" href={fiberglassHref} aria-current={page === 'fiberglass' ? 'page' : undefined} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>Производство из стеклопластика</a></div>
  </nav>{search && <form className="search-popover" onSubmit={submitSearch}><label htmlFor="site-search">Найти раздел</label><div><input id="site-search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Например, производство" autoFocus/><button aria-label="Искать"><Icon name="search"/></button></div><small>{lang === 'EN' ? 'English version coming soon' : 'Поиск по разделам страницы'}</small></form>}{lang === 'EN' && <div className="language-note" role="status">Английская версия скоро появится</div>}</header>;
}

function Hero() {
  const title = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) return;
      gsap.from('.hero-title-line', { y: 34, opacity: 0, duration: 1.05, stagger: 0.16, ease: 'power3.out', delay: 0.25 });
      gsap.from('.hero-copy-left p, .hero-copy-right .button', { y: 18, opacity: 0, duration: 0.75, stagger: 0.12, delay: 0.75 });
      gsap.fromTo('.hero-image', { scale: 1.055 }, { scale: 1, duration: 2.4, ease: 'power2.out' });
    }, title);
    return () => ctx.revert();
  }, []);
  return <section className="hero" id="top" ref={title} aria-labelledby="hero-title"><div className="hero-image" style={{ backgroundImage: `url("${img('hero-wide-4k.jpg')}")` }} role="img" aria-label="Аттракцион ГоркиLand на фоне голубого неба"/><div className="hero-wash"/><div className="hero-layout"><div className="hero-copy hero-copy-left"><h1 id="hero-title" className="hero-title"><span className="hero-title-line hero-left">От замысла</span><span className="sr-only"> до запуска</span></h1><p>Инженерно-производственная компания</p></div><div className="hero-copy hero-copy-right"><span className="hero-title-line hero-right" aria-hidden="true">до запуска</span><a className="button button-orange" href="#contacts">Рассчитать проект <Icon name="arrow"/></a></div></div></section>;
}

function SectionHeading({ eyebrow, title, description }: { eyebrow?: string; title: ReactNode; description?: ReactNode }) { return <div className="section-heading"><div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2>{title}</h2></div>{description && <p>{description}</p>}</div>; }

function CategoryIcon({ name }: { name: typeof attractionCategories[number]['icon'] }) {
  const common = { width: 42, height: 42, viewBox: '0 0 48 48', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const };
  if (name === 'child') return <svg {...common}><circle cx="24" cy="10" r="4"/><path d="M24 15v12m-8-7 8 4 8-4m-8 7-7 12m7-12 8 12M9 39h30"/><path d="M6 24h4m28 0h4"/></svg>;
  if (name === 'family') return <svg {...common}><circle cx="17" cy="13" r="4"/><circle cx="31" cy="13" r="4"/><path d="M17 18v12m-7-7 7 3 7-3m7-5v12m-7-7 7 3 7-3M17 30l-7 9m7-9 5 9m9-9-5 9m5-9 5 9"/></svg>;
  if (name === 'extreme') return <svg {...common}><path d="M8 39h32M12 39l5-25h14l5 25M17 14l14 25M31 14 17 39"/><circle cx="24" cy="10" r="4"/><path d="M7 8l3 3m31-3-3 3"/></svg>;
  return <svg {...common}><circle cx="24" cy="24" r="4"/><circle cx="24" cy="24" r="13"/><path d="M24 11V5m0 38v-6M11 24H5m38 0h-6M15 15l-4-4m26 26-4-4m0-18 4-4M11 37l4-4"/><path d="M20 24h8m-4-4v8"/></svg>;
}

const attractionPageHref = (slug: string) => `${homeHref}?page=attraction&ride=${encodeURIComponent(slug)}`;

function AttractionCategoryTags({ ride }: { ride: Attraction }) {
  return <span className="attraction-category-tags">{ride.categories.map(slug => {
    const category = attractionCategories.find(item => item.slug === slug);
    return category ? <a key={slug} href={`${homeHref}?page=${category.slug}`}>{category.title.replace(' аттракционы', '')}</a> : null;
  })}</span>;
}

function AttractionCard({ ride, index }: { ride: Attraction; index: number }) {
  return <article className={`attraction-card ${ride.image ? '' : 'attraction-card-no-image'}`}>
    <a className="attraction-card-main" href={attractionPageHref(ride.slug)} aria-label={`Подробнее: ${ride.title}`}>
      <span className={`attraction-image ${ride.image ? '' : 'attraction-image-empty'}`}>{ride.image && <img src={img(ride.image)} alt="" loading="lazy"/>}<span className="card-index">{String(index + 1).padStart(2, '0')}</span><span className="card-open"><Icon name="arrow"/></span></span>
      <span className="attraction-title">{ride.title}</span>
    </a>
    <AttractionCategoryTags ride={ride}/>
  </article>;
}

function BrandStatement() { return <section className="brand-statement" aria-label="Создаём аттракционы, которые становятся центром парка"><h2>Создаём<br/>аттракционы,<br/>которые<br/>становятся<br/>центром парка</h2><nav className="attraction-category-links" aria-label="Категории аттракционов">{attractionCategories.map(category => <a key={category.slug} href={`${homeHref}?page=${category.slug}`}><CategoryIcon name={category.icon}/><span>{category.title}</span><Icon name="arrow"/></a>)}</nav></section>; }

function AttractionCategoryPage({ slug }: { slug: string }) {
  const category = attractionCategories.find(item => item.slug === slug);
  useEffect(() => { if (category) document.title = `${category.title} — ГоркиLand`; }, [category]);
  if (!category) return null;
  const rides = attractions.filter(ride => ride.categories.includes(category.slug));
  const countWord = rides.length % 10 === 1 && rides.length % 100 !== 11 ? 'аттракцион' : rides.length % 10 >= 2 && rides.length % 10 <= 4 && (rides.length % 100 < 12 || rides.length % 100 > 14) ? 'аттракциона' : 'аттракционов';
  return <div className="attraction-collection-page">
    <section className="attraction-collection-hero"><div className="attraction-category-wrap"><a className="attraction-category-back" href={`${homeHref}#top`}>Главная <span>/</span> Аттракционы</a><span className="eyebrow">Подборка аттракционов</span><h1>{category.title}</h1><p>{category.description}</p><nav className="attraction-category-switcher" aria-label="Другие категории аттракционов">{attractionCategories.map(item => <a className={item.slug === slug ? 'active' : ''} key={item.slug} href={`${homeHref}?page=${item.slug}`}>{item.title}</a>)}</nav></div></section>
    <section className="attraction-collection-results"><div className="attraction-category-wrap"><div className="attraction-collection-count"><span>{String(rides.length).padStart(2, '0')} {countWord}</span><a className="text-link" href={`${homeHref}#attractions`}>Весь каталог <Icon name="arrow"/></a></div><div className="attraction-grid">{rides.map((ride, index) => <AttractionCard key={ride.slug} ride={ride} index={index}/>)}</div></div></section>
  </div>;
}

function FerrisWheelDetail({ ride }: { ride: Attraction }) {
  const wheelPhotos = [
    { image: 'wheel-accessible-cabin.png', alt: 'Посадка пассажира в кабину колеса обозрения' },
    { image: 'wheel-night-view.png', alt: 'Колесо обозрения с вечерней подсветкой' },
    { image: 'wheel-blue-sky.png', alt: 'Колесо обозрения на фоне голубого неба' },
    { image: 'wheel-enclosed-cabins.png', alt: 'Колесо обозрения с закрытыми кабинами' },
    { image: 'wheel-city-panorama.png', alt: 'Вид на город и парк с колеса обозрения' },
    { image: 'wheel-park-view.jpg', alt: 'Колесо обозрения среди деревьев и городской застройки' },
  ];
  return <div className="attraction-detail-page ferris-wheel-page">
    <section className="ferris-wheel-hero"><div className="attraction-category-wrap"><a className="attraction-category-back" href={`${homeHref}#attractions`}>Главная <span>/</span> Аттракционы</a><div className="ferris-wheel-hero-grid"><div className="ferris-wheel-hero-copy"><span className="eyebrow">Обзорные аттракционы</span><h1>Колесо<br/>обозрения</h1><p>Проектируем и производим колёса обозрения высотой от 35 до 150 метров. Подбираем конфигурацию, кабины и оснащение под задачи парка и особенности площадки.</p><AttractionCategoryTags ride={ride}/><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div><figure className="ferris-wheel-hero-image"><img src={img('wheel-blue-sky.png')} alt="Колесо обозрения на фоне голубого неба"/></figure></div></div></section>
    <section className="ferris-wheel-facts"><div className="attraction-category-wrap"><div className="ferris-wheel-facts-grid"><article><strong>35–150 м</strong><span>варианты высоты колеса</span></article><article><strong>40 лет</strong><span>расчётный ресурс основных конструкций</span></article><article><strong>−20…+45 °C</strong><span>указанный диапазон температуры эксплуатации</span></article><article><strong>4 сезона</strong><span>кабины с кондиционером и отоплением</span></article></div></div></section>
    <section className="ferris-wheel-specs"><div className="attraction-category-wrap"><div className="ferris-wheel-section-heading"><span className="eyebrow">Технические параметры</span><h2>Размеры, конструкция, эксплуатация</h2><p>Базовые показатели и типоразмеры из каталога. Конфигурацию и требования к площадке уточняют для конкретного проекта.</p></div><div className="ferris-wheel-specs-grid"><article className="ferris-wheel-spec-heights"><span>01 / ВЫСОТА</span><h3>Доступные типоразмеры</h3><p>35 · 41 · 50 · 55 · 65 · 75 · 85 · 100–150 м</p></article><article><span>02 / КОНСТРУКЦИЯ</span><h3>Остекление кабин</h3><p>Закалённое стекло толщиной 6 мм.</p></article><article><span>03 / РЕСУРС</span><h3>Расчётный срок службы</h3><p>40 лет для основных конструкций аттракциона.</p></article><article><span>04 / КЛИМАТ</span><h3>Круглогодичная эксплуатация</h3><p>Температурный диапазон от −20 до +45 °C; кабины оборудуются отоплением и кондиционером.</p></article><article><span>05 / ОСВЕЩЕНИЕ</span><h3>Светодиодная иллюминация</h3><p>Варианты установки подсветки с одной или двух сторон колеса.</p></article><article><span>06 / ПРОЕКТИРОВАНИЕ</span><h3>Расчёты под площадку</h3><p>При проектировании учитываются ветровые нагрузки и параметры места установки.</p></article></div></div></section>
    <section className="ferris-wheel-config"><div className="attraction-category-wrap"><div className="ferris-wheel-section-heading"><span className="eyebrow">Конфигурация</span><h2>Под задачи площадки и гостей</h2><p>Высота, оснащение и оформление колеса подбираются с учётом концепции проекта и сценариев посещения.</p></div><div className="ferris-wheel-config-grid"><figure><img src={img('wheel-accessible-cabin.png')} alt="Кабина колеса обозрения и посадка пассажира на кресле-коляске" loading="lazy"/></figure><div className="ferris-wheel-option-list"><article><span>01</span><div><h3>Кабины</h3><p>Индивидуальный дизайн, VIP-исполнение с эксклюзивной отделкой, мягкими диванами и мини-баром, а также кабины для маломобильных пассажиров.</p></div></article><article><span>02</span><div><h3>Оформление</h3><p>Брендирование и тематический дизайн кабин, светодиодная иллюминация с одной или двух сторон колеса.</p></div></article><article><span>03</span><div><h3>Сервисы для гостей</h3><p>Настраиваемый аудио- или видеогид помогает дополнить поездку информацией о городе и парке.</p></div></article><article><span>04</span><div><h3>Дополнительное оснащение</h3><p>На конструкции можно предусмотреть рекламные носители, включая LED-экраны, а также систему контроля доступа и выручки.</p></div></article></div></div></div></section>
    <section className="ferris-wheel-gallery"><div className="attraction-category-wrap"><div className="ferris-wheel-section-heading"><span className="eyebrow">Галерея</span><h2>Колесо в деталях и в пространстве</h2></div><div className="ferris-wheel-gallery-grid">{wheelPhotos.map(photo => <figure key={photo.image}><img src={img(photo.image)} alt={photo.alt} loading="lazy"/></figure>)}</div></div></section>
    <section className="ferris-wheel-engineering"><div className="attraction-category-wrap"><div className="ferris-wheel-section-heading"><span className="eyebrow">Инженерия и сопровождение</span><h2>От расчёта до эксплуатации</h2></div><div className="ferris-wheel-engineering-grid"><article><span>01 / ПРОЕКТИРОВАНИЕ</span><h3>Расчёты под условия площадки</h3><p>При проектировании учитываются ветровые нагрузки и параметры будущего места установки.</p></article><article><span>02 / КОНСТРУКЦИЯ</span><h3>Решения для ежедневной работы</h3><p>В каталоге указано остекление кабин закалённым стеклом толщиной 6 мм, простота обслуживания и минимум критичных компонентов.</p></article><article><span>03 / СЕРВИС</span><h3>Поддержка на всех этапах</h3><p>Монтажная бригада и сервисная служба сопровождают установку и запуск, а затем оказывают консультационную и техническую поддержку.</p></article></div></div></section>
    <section className="ferris-wheel-cta"><div className="attraction-category-wrap"><span className="eyebrow">Следующий шаг</span><h2>Обсудим колесо<br/>для вашей площадки</h2><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div></section>
  </div>;
}

function AutodromDetail({ ride }: { ride: Attraction }) {
  const photos = [
    { image: 'autodrom-day.jpg', alt: 'Автодром с машинками в парке развлечений' },
    { image: 'autodrom-evening.jpg', alt: 'Автодром с вечерней иллюминацией' },
    { image: 'autodrom-park.jpg', alt: 'Автодром и тематическое оформление площадки' },
  ];
  return <div className="attraction-detail-page autodrom-page">
    <section className="autodrom-hero"><div className="attraction-category-wrap"><a className="attraction-category-back" href={`${homeHref}#attractions`}>Главная <span>/</span> Аттракционы</a><div className="autodrom-hero-grid"><div className="autodrom-hero-copy"><span className="eyebrow">Детские и семейные аттракционы</span><h1>Автодром</h1><p>Первая «школа вождения» для детей и подростков. Проектируем автодром под площадь, формат парка и желаемое оформление.</p><AttractionCategoryTags ride={ride}/><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div><figure className="autodrom-hero-image"><img src={img(photos[0].image)} alt={photos[0].alt}/></figure></div></div></section>
    <section className="autodrom-facts"><div className="attraction-category-wrap"><div className="autodrom-facts-grid"><article><strong>10 × 15 м</strong><span>вариант габаритов аттракциона</span></article><article><strong>25 × 25 м</strong><span>размер площадки по каталогу</span></article><article><strong>22 кВт</strong><span>установленная мощность</span></article><article><strong>−10…+45 °C</strong><span>температура эксплуатации по каталогу</span></article></div></div></section>
    <section className="autodrom-specs"><div className="attraction-category-wrap"><div className="autodrom-section-heading"><span className="eyebrow">Технические требования и показатели</span><h2>Параметры для подготовки площадки</h2><p>Значения приведены по опубликованным данным автодрома; окончательная конфигурация уточняется при проектировании.</p></div><div className="autodrom-specs-list"><article><span>01</span><h3>Габаритные размеры</h3><p>10 × 15 м или 22,7 × 13,8 м — варианты, указанные в каталоге.</p></article><article><span>02</span><h3>Высота до токопроводящей сетки</h3><p>2,75 м от пола.</p></article><article><span>03</span><h3>Подключение к сети</h3><p>380 В · 3 фазы · 50 Гц · 100 А · N + PE.</p></article><article><span>04</span><h3>Мощность иллюминации</h3><p>5 кВт.</p></article><article><span>05</span><h3>Основание</h3><p>В способе установки указано: без фундамента.</p></article><article><span>06</span><h3>Рабочий цикл пола</h3><p>Один оборот за 5 минут.</p></article></div></div></section>
    <section className="autodrom-config"><div className="attraction-category-wrap"><div className="autodrom-section-heading"><span className="eyebrow">Формат проекта</span><h2>Автодром под задачи парка</h2><p>Планировку, оснащение и внешний вид аттракциона можно адаптировать к площадке и аудитории.</p></div><div className="autodrom-config-grid"><article><span>01</span><div><h3>Оформление</h3><p>Стилизованные машинки, тематическое оформление периметра и бортиков помогают связать аттракцион с концепцией парка.</p></div></article><article><span>02</span><div><h3>Варианты крыши</h3><p>Можно выбрать мягкую крышу из тента или жёсткую конструкцию из профиля.</p></div></article><article><span>03</span><div><h3>Планировка</h3><p>В каталоге указаны габариты 10 × 15 м и 22,7 × 13,8 м, а рекомендуемый размер площадки — 25 × 25 м.</p></div></article></div></div></section>
    <section className="autodrom-engineering"><div className="attraction-category-wrap"><div className="autodrom-section-heading"><span className="eyebrow">Инженерия и сопровождение</span><h2>Надёжная работа и поддержка</h2></div><div className="autodrom-engineering-grid"><article><span>01 / РАСЧЁТЫ</span><h3>Под условия площадки</h3><p>Конструкция рассчитывается с учётом ветровых нагрузок и особенностей будущего места установки.</p></article><article><span>02 / КОНСТРУКЦИЯ</span><h3>Продуманная система</h3><p>По данным производителя, в конструкции предусмотрено минимальное количество критичных компонентов; работа сохраняется при отказе приводного двигателя или частотного преобразователя.</p></article><article><span>03 / СОПРОВОЖДЕНИЕ</span><h3>От монтажа до эксплуатации</h3><p>Монтажная бригада и сервисная служба сопровождают установку и запуск, а также помогают при дальнейшей эксплуатации.</p></article></div></div></section>
    <section className="autodrom-gallery"><div className="attraction-category-wrap"><div className="autodrom-section-heading"><span className="eyebrow">Галерея</span><h2>Автодром в парке</h2></div><div className="autodrom-gallery-grid">{photos.map(photo => <figure key={photo.image}><img src={img(photo.image)} alt={photo.alt} loading="lazy"/></figure>)}</div></div></section>
    <section className="autodrom-cta"><div className="attraction-category-wrap"><span className="eyebrow">Следующий шаг</span><h2>Обсудим автодром<br/>для вашей площадки</h2><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div></section>
  </div>;
}

function GiantSwingsDetail({ ride }: { ride: Attraction }) {
  const specs = [
    ['01 / ВЫСОТА', 'Высота аттракциона', '10 или 18,5 м'],
    ['02 / ПЛОЩАДКА', 'Размер площадки', '12 × 19 м'],
    ['03 / ПОДВЕС', 'Высота подвеса гондолы', '9,3 м'],
    ['04 / ДВИЖЕНИЕ', 'Угол раскачивания', '360°'],
    ['05 / СКОРОСТЬ', 'Скорость движения', '12 м/с'],
    ['06 / ПРИВОД', 'Мощность электродвигателей', '55 или 110 кВт'],
    ['07 / ПОСАДКА', 'Количество мест', '12, 16, 18 или 24'],
    ['08 / ПОТОК', 'Производительность', 'до 400 человек в час'],
    ['09 / ЭКСПЛУАТАЦИЯ', 'Температура работы', 'от 0 до +45 °C'],
    ['10 / УСТАНОВКА', 'Основание', 'без фундамента'],
    ['11 / ПЕРЕВОЗКА', 'Транспортировка', '4 еврофуры длиной 13,6 м'],
    ['12 / ДОПУСК', 'Возраст и рост', 'Дети 6–12 лет выше 120 см — со взрослым; посетители выше 140 см — самостоятельно'],
  ];
  return <div className="attraction-detail-page giant-swings-page">
    <section className="giant-swings-hero"><div className="attraction-category-wrap"><a className="attraction-category-back" href={`${homeHref}#attractions`}>Главная <span>/</span> Аттракционы</a><div className="giant-swings-hero-grid"><div className="giant-swings-hero-copy"><span className="eyebrow">Экстремальный аттракцион</span><h1>Гигантские<br/>качели 360°</h1><p>Аттракцион с полным переворотом для парков развлечений. Высоту, число посадочных мест и мощность подбирают под проект и условия площадки.</p><AttractionCategoryTags ride={ride}/><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div><figure className="giant-swings-hero-image"><img src={img(ride.image)} alt="Гигантские качели с переворотом на 360 градусов"/></figure></div></div></section>
    <section className="giant-swings-facts"><div className="attraction-category-wrap"><div className="giant-swings-facts-grid"><article><strong>360°</strong><span>полный переворот гондолы</span></article><article><strong>10 / 18,5 м</strong><span>варианты высоты</span></article><article><strong>12–24</strong><span>посадочных места</span></article><article><strong>до 400</strong><span>человек в час по данным каталога</span></article></div></div></section>
    <section className="giant-swings-specs"><div className="attraction-category-wrap"><div className="giant-swings-section-heading"><span className="eyebrow">Технические параметры</span><h2>Показатели для проекта и площадки</h2><p>Значения приведены по каталогу производителя. Комплектацию и требования к площадке уточняют для выбранной модели.</p></div><div className="giant-swings-specs-grid">{specs.map(([label, title, value]) => <article key={label}><span>{label}</span><h3>{title}</h3><p>{value}</p></article>)}</div></div></section>
    <section className="giant-swings-design"><div className="attraction-category-wrap"><div className="giant-swings-section-heading"><span className="eyebrow">Комфорт и оформление</span><h2>Конструкция под концепцию парка</h2></div><div className="giant-swings-design-grid"><article><span>01</span><h3>Посадочные места</h3><p>Анатомическая форма кресел помогает удобно разместиться; пассажиры фиксируются плечевой системой удержания.</p></article><article><span>02</span><h3>Тематический дизайн</h3><p>Внешнее оформление можно адаптировать к общей концепции и ландшафту парка.</p></article><article><span>03</span><h3>Предварительное моделирование</h3><p>Компьютерная визуализация помогает оценить внешний вид и техническую совместимость с инфраструктурой.</p></article></div><figure className="giant-swings-detail-image"><img src={img('качели-с-переворотом-360.jpg')} alt="Гигантские качели в парке" loading="lazy"/></figure></div></section>
    <section className="giant-swings-cta"><div className="attraction-category-wrap"><span className="eyebrow">Следующий шаг</span><h2>Обсудим гигантские качели<br/>для вашей площадки</h2><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div></section>
  </div>;
}

function ChainCarouselLiftDetail({ ride }: { ride: Attraction }) {
  const photos = [
    { image: 'chain-lift-park.jpg', alt: 'Цепочная карусель с подъёмом в парке' },
    { image: 'chain-lift-riders.jpg', alt: 'Гости парка на креслах цепочной карусели' },
    { image: 'chain-lift-hero.jpg', alt: 'Высотная цепочная карусель с красными креслами' },
  ];
  const specs = [
    ['01 / ВЫСОТА', 'Высота ствола', '32 / 50 / 60 м'],
    ['02 / ПОДЪЁМ', 'Высота подъёма кресла', 'от 27 м'],
    ['03 / ПЛОЩАДКА', 'Диаметр площадки', 'Ø 27 м'],
    ['04 / ВМЕСТИМОСТЬ', 'Посадочные места', '20 / 30 человек'],
    ['05 / ПРОИЗВОДИТЕЛЬНОСТЬ', 'Пропускная способность', 'до 300 человек в час'],
    ['06 / СКОРОСТЬ', 'Подъём зонта', '0,35–0,5 м/с'],
    ['07 / ВРАЩЕНИЕ', 'Скорость вращения зонта', 'до 10 об/мин'],
    ['08 / ЭКСПЛУАТАЦИЯ', 'Температура воздуха', 'от 0 до +45 °C'],
    ['09 / ДОСТАВКА', 'Транспортировка', '7 еврофур длиной 13,6 м'],
  ];
  return <div className="attraction-detail-page chain-lift-page">
    <section className="chain-lift-hero"><div className="attraction-category-wrap"><a className="attraction-category-back" href={`${homeHref}#attractions`}>Главная <span>/</span> Аттракционы</a><div className="chain-lift-hero-grid"><div className="chain-lift-hero-copy"><span className="eyebrow">Семейный, экстремальный и обзорный аттракцион</span><h1>Цепочная<br/>карусель<br/>с подъёмом</h1><p>Высотная карусель поднимает гостей над парком и открывает панораму, объединяя динамичное катание и обзорный формат.</p><AttractionCategoryTags ride={ride}/><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div><figure className="chain-lift-hero-image"><img src={img('chain-lift-hero.jpg')} alt="Цепочная карусель с подъёмом на фоне неба"/></figure></div></div></section>
    <section className="chain-lift-facts"><div className="attraction-category-wrap"><div className="chain-lift-facts-grid"><article><strong>20 / 30</strong><span>посадочных мест</span></article><article><strong>до 300</strong><span>гостей в час</span></article><article><strong>от 27 м</strong><span>высота подъёма кресла</span></article><article><strong>до 10</strong><span>оборотов в минуту</span></article></div></div></section>
    <section className="chain-lift-specs"><div className="attraction-category-wrap"><div className="chain-lift-section-heading"><span className="eyebrow">Технические параметры</span><h2>Показатели для проекта и площадки</h2><p>Характеристики приведены по информации производителя. Конфигурацию и требования к площадке уточняют для выбранного типоразмера.</p></div><div className="chain-lift-specs-grid">{specs.map(([label, title, value]) => <article key={label}><span>{label}</span><h3>{title}</h3><p>{value}</p></article>)}</div></div></section>
    <section className="chain-lift-features"><div className="attraction-category-wrap"><div className="chain-lift-section-heading"><span className="eyebrow">Особенности аттракциона</span><h2>Высота, динамика и выразительный силуэт</h2></div><div className="chain-lift-features-grid"><article><span>01</span><h3>Панорамный формат</h3><p>Карусель поднимает кресла на высоту от 27 метров и становится заметным ориентиром на территории парка.</p></article><article><span>02</span><h3>Вместимость и ритм</h3><p>Варианты на 20 или 30 мест и производительность до 300 гостей в час подходят для площадок с активным потоком посетителей.</p></article><article><span>03</span><h3>Надёжная эксплуатация</h3><p>Производитель отмечает простоту обслуживания, надёжные приводные механизмы и конструкцию с небольшим количеством критичных компонентов.</p></article></div></div></section>
    <section className="chain-lift-gallery"><div className="attraction-category-wrap"><div className="chain-lift-section-heading"><span className="eyebrow">Галерея</span><h2>Карусель в парке и в движении</h2></div><div className="chain-lift-gallery-grid">{photos.map(photo => <figure key={photo.image}><img src={img(photo.image)} alt={photo.alt} loading="lazy"/></figure>)}</div></div></section>
    <section className="chain-lift-cta"><div className="attraction-category-wrap"><span className="eyebrow">Следующий шаг</span><h2>Обсудим цепочную карусель<br/>для вашей площадки</h2><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div></section>
  </div>;
}

function ObservationTowerDetail({ ride }: { ride: Attraction }) {
  const photos = [
    { image: 'observation-tower-landscape.jpg', alt: 'Обзорная башня над лесным парком и панорамой местности' },
    { image: 'observation-tower-panorama.jpg', alt: 'Панорамный вид из кабины обзорной башни' },
    { image: 'observation-tower-detail.jpg', alt: 'Панорамная площадка обзорной башни' },
  ];
  const specs = [
    ['01 / ВЫСОТА', 'Варианты высоты', '51 м / 83 м'],
    ['02 / ПЛОЩАДКА', 'Размер места установки', '15 × 20 м / 24 × 30 м'],
    ['03 / ВМЕСТИМОСТЬ', 'Посадочные места', '50–100 человек'],
    ['04 / СЕАНС', 'Продолжительность поездки', '10–20 минут'],
    ['05 / ПОТОК', 'Производительность', '180–300 человек в час'],
    ['06 / ПОДЪЁМ', 'Скорость движения зонта', '0,35–0,5 м/с'],
    ['07 / МОЩНОСТЬ', 'Потребление', 'от 30 кВт'],
    ['08 / ПОГОДА', 'Температура эксплуатации', 'от −20 до +45 °C'],
    ['09 / МОНТАЖ', 'Основание', 'Бетонный фундамент'],
    ['10 / ДОСТАВКА', 'Транспортировка', '7–10 еврофур длиной 13,6 м'],
  ];
  return <div className="attraction-detail-page observation-tower-page">
    <section className="observation-tower-hero"><div className="attraction-category-wrap"><a className="attraction-category-back" href={`${homeHref}#attractions`}>Главная <span>/</span> Аттракционы</a><div className="observation-tower-hero-grid"><div className="observation-tower-hero-copy"><span className="eyebrow">Семейный и обзорный аттракцион</span><h1>Обзорная<br/>башня</h1><p>Поднимает гостей над парком и открывает панораму пространства. Высота, вместимость и параметры площадки подбираются под задачу проекта.</p><AttractionCategoryTags ride={ride}/><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div><figure className="observation-tower-hero-image"><img src={img('observation-tower-hero.jpg')} alt="Обзорная башня с панорамной площадкой среди деревьев"/></figure></div></div></section>
    <section className="observation-tower-facts"><div className="attraction-category-wrap"><div className="observation-tower-facts-grid"><article><strong>51 / 83 м</strong><span>варианты высоты башни</span></article><article><strong>50–100</strong><span>посадочных мест</span></article><article><strong>10–20 мин</strong><span>длительность сеанса</span></article><article><strong>360°</strong><span>обзор с поворотной площадки</span></article></div></div></section>
    <section className="observation-tower-specs"><div className="attraction-category-wrap"><div className="observation-tower-section-heading"><span className="eyebrow">Технические параметры</span><h2>Показатели для проекта и площадки</h2><p>Значения приведены по информации производителя. Габариты и комплектацию уточняют для выбранной высоты башни и условий площадки.</p></div><div className="observation-tower-specs-grid">{specs.map(([label, title, value]) => <article key={label}><span>{label}</span><h3>{title}</h3><p>{value}</p></article>)}</div></div></section>
    <section className="observation-tower-features"><div className="attraction-category-wrap"><div className="observation-tower-section-heading"><span className="eyebrow">Конструкция и впечатления</span><h2>Панорама, комфорт и инженерный расчёт</h2></div><div className="observation-tower-features-grid"><article><span>01</span><h3>Круговой обзор</h3><p>Поворотный механизм панорамной площадки позволяет гостям осматривать окрестности по кругу.</p></article><article><span>02</span><h3>Комфорт в любую погоду</h3><p>Павильон оборудован климатической системой и прочными окнами для комфортного пребывания гостей.</p></article><article><span>03</span><h3>Продуманная инженерия</h3><p>В проекте учитываются ветровые нагрузки. Производитель также указывает резервирование приводной системы и сигнальные огни светоограждения.</p></article></div></div></section>
    <section className="observation-tower-gallery"><div className="attraction-category-wrap"><div className="observation-tower-section-heading"><span className="eyebrow">Галерея</span><h2>Башня и виды с высоты</h2></div><div className="observation-tower-gallery-grid">{photos.map(photo => <figure key={photo.image}><img src={img(photo.image)} alt={photo.alt} loading="lazy"/></figure>)}</div></div></section>
    <section className="observation-tower-cta"><div className="attraction-category-wrap"><span className="eyebrow">Следующий шаг</span><h2>Обсудим обзорную башню<br/>для вашей площадки</h2><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div></section>
  </div>;
}

function SaucerDetail({ ride }: { ride: Attraction }) {
  const photos = [
    { image: 'saucer-wave.jpg', alt: 'Аттракцион «Тарелка» на волновой трассе' },
    { image: 'saucer-ride.jpg', alt: 'Гости на круговой платформе аттракциона «Тарелка»' },
  ];
  const specs = [
    ['01 / ВЫСОТА', 'Высота аттракциона', '12 м'],
    ['02 / ТРАССА', 'Габариты с волной / без волны', '8 × 75,7 м / 8 × 35 м'],
    ['03 / ПЛАТФОРМА', 'Диаметр тарелки', '11 м'],
    ['04 / ПОДЪЁМ', 'Высота подъёма платформы', '7 м'],
    ['05 / ВМЕСТИМОСТЬ', 'Посадочные места', '16 человек'],
    ['06 / ПОТОК', 'Производительность', 'до 200 человек в час'],
    ['07 / ДВИЖЕНИЕ', 'Скорость тарелки', 'до 12 м/с'],
    ['08 / МОЩНОСТЬ', 'Установленная мощность вращения', 'до 9 кВт'],
    ['09 / ПОГОДА', 'Температура эксплуатации', 'от 0 до +45 °C'],
    ['10 / МОНТАЖ', 'Основание', 'Бетонный фундамент'],
    ['11 / ДОСТАВКА', 'Транспортировка', '5 еврофур длиной 13,6 м'],
  ];
  return <div className="attraction-detail-page saucer-page">
    <section className="saucer-hero"><div className="attraction-category-wrap"><a className="attraction-category-back" href={`${homeHref}#attractions`}>Главная <span>/</span> Аттракционы</a><div className="saucer-hero-grid"><div className="saucer-hero-copy"><span className="eyebrow">Семейный и экстремальный аттракцион</span><h1>Тарелка</h1><p>Круговая платформа вращается и поднимается по волновой трассе, создавая ощущение невесомости. Длину трассы и интенсивность движения можно выбрать под формат парка.</p><AttractionCategoryTags ride={ride}/><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div><figure className="saucer-hero-image"><img src={img('saucer-hero.jpg')} alt="Аттракцион «Тарелка» с платформой на волновой трассе"/></figure></div></div></section>
    <section className="saucer-facts"><div className="attraction-category-wrap"><div className="saucer-facts-grid"><article><strong>12 м</strong><span>высота аттракциона</span></article><article><strong>16</strong><span>посадочных мест</span></article><article><strong>до 200</strong><span>гостей в час</span></article><article><strong>до 9 кВт</strong><span>мощность вращения</span></article></div></div></section>
    <section className="saucer-specs"><div className="attraction-category-wrap"><div className="saucer-section-heading"><span className="eyebrow">Технические параметры</span><h2>Показатели для проекта и площадки</h2><p>Характеристики приведены по информации производителя. Габариты трассы зависят от исполнения аттракциона с волновым участком или без него.</p></div><div className="saucer-specs-grid">{specs.map(([label, title, value]) => <article key={label}><span>{label}</span><h3>{title}</h3><p>{value}</p></article>)}</div></div></section>
    <section className="saucer-features"><div className="attraction-category-wrap"><div className="saucer-section-heading"><span className="eyebrow">Особенности аттракциона</span><h2>Одна платформа — разные впечатления</h2></div><div className="saucer-features-grid"><article><span>01</span><h3>Настраиваемая динамика</h3><p>Частотное управление позволяет плавно регулировать скорость и амплитуду движения — от семейного режима до более интенсивного катания.</p></article><article><span>02</span><h3>Совместное катание</h3><p>Гости размещаются на одной платформе лицом друг к другу и делят впечатления с друзьями, близкими или коллегами.</p></article><article><span>03</span><h3>Зрелищный формат</h3><p>Движение платформы по волновой трассе хорошо заметно со стороны и помогает аттракциону стать ярким элементом парка.</p></article></div></div></section>
    <section className="saucer-gallery"><div className="attraction-category-wrap"><div className="saucer-section-heading"><span className="eyebrow">Галерея</span><h2>«Тарелка» в движении</h2></div><div className="saucer-gallery-grid">{photos.map(photo => <figure key={photo.image}><img src={img(photo.image)} alt={photo.alt} loading="lazy"/></figure>)}</div></div></section>
    <section className="saucer-cta"><div className="attraction-category-wrap"><span className="eyebrow">Следующий шаг</span><h2>Обсудим «Тарелку»<br/>для вашей площадки</h2><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div></section>
  </div>;
}

function TiltingChainCarouselDetail({ ride }: { ride: Attraction }) {
  const photos = [
    { image: 'tilting-carousel-night.jpg', alt: 'Цепочная карусель с наклоном в вечерней иллюминации' },
  ];
  const specs = [
    ['01 / ВЫСОТА', 'Высота аттракциона', 'до 15 м'],
    ['02 / ПЛОЩАДКА', 'Диаметр площадки', 'Ø 20 м'],
    ['03 / ВМЕСТИМОСТЬ', 'Посадочные места', '16 / 24 / 32 человека'],
    ['04 / ПОТОК', 'Производительность', 'до 400 человек в час'],
    ['05 / ПОДЪЁМ', 'Высота подъёма зонта', '8,7 м'],
    ['06 / СКОРОСТЬ', 'Скорость подъёма зонта', '0,12 м/с'],
    ['07 / ВРАЩЕНИЕ', 'Скорость вращения', 'до 12 об/мин'],
    ['08 / МОЩНОСТЬ', 'Потребление', '32 кВт'],
    ['09 / ПОГОДА', 'Температура эксплуатации', 'от 0 до +45 °C'],
    ['10 / МОНТАЖ', 'Способ установки', 'Без фундамента'],
    ['11 / ДОСТАВКА', 'Транспортировка', '2 еврофуры длиной 13,6 м'],
  ];
  return <div className="attraction-detail-page tilting-carousel-page">
    <section className="tilting-carousel-hero"><div className="attraction-category-wrap"><a className="attraction-category-back" href={`${homeHref}#attractions`}>Главная <span>/</span> Аттракционы</a><div className="tilting-carousel-hero-grid"><div className="tilting-carousel-hero-copy"><span className="eyebrow">Детский и семейный аттракцион</span><h1>Цепочная<br/>карусель<br/>с наклоном</h1><p>Универсальная карусель для парков развлечений, детских площадок и тематических пространств. Доступны динамичный вариант с наклоном и классическое исполнение без наклона.</p><AttractionCategoryTags ride={ride}/><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div><figure className="tilting-carousel-hero-image"><img src={img('tilting-carousel-hero.jpg')} alt="Цепочная карусель с наклоном в парке"/></figure></div></div></section>
    <section className="tilting-carousel-facts"><div className="attraction-category-wrap"><div className="tilting-carousel-facts-grid"><article><strong>до 15 м</strong><span>высота аттракциона</span></article><article><strong>16 / 24 / 32</strong><span>посадочных места</span></article><article><strong>до 400</strong><span>гостей в час</span></article><article><strong>до 12</strong><span>оборотов в минуту</span></article></div></div></section>
    <section className="tilting-carousel-specs"><div className="attraction-category-wrap"><div className="tilting-carousel-section-heading"><span className="eyebrow">Технические параметры</span><h2>Показатели для проекта и площадки</h2><p>Данные приведены по информации производителя. Цепочные карусели доступны в исполнении с наклоном и без наклона.</p></div><div className="tilting-carousel-specs-grid">{specs.map(([label, title, value]) => <article key={label}><span>{label}</span><h3>{title}</h3><p>{value}</p></article>)}</div></div></section>
    <section className="tilting-carousel-features"><div className="attraction-category-wrap"><div className="tilting-carousel-section-heading"><span className="eyebrow">Особенности аттракциона</span><h2>Комфортное катание и выразительный образ</h2></div><div className="tilting-carousel-features-grid"><article><span>01</span><h3>Два формата движения</h3><p>Можно выбрать динамичный наклонный вариант или универсальную карусель без наклона, исходя из аудитории и концепции площадки.</p></article><article><span>02</span><h3>Плавный ход</h3><p>Электрический привод обеспечивает мягкий старт, остановку и равномерное вращение для комфортного катания.</p></article><article><span>03</span><h3>Простота обслуживания</h3><p>Производитель отмечает надёжные приводные механизмы, учёт ветровых нагрузок и небольшое количество критичных компонентов.</p></article></div></div></section>
    <section className="tilting-carousel-gallery"><div className="attraction-category-wrap"><div className="tilting-carousel-section-heading"><span className="eyebrow">Галерея</span><h2>Карусель в вечерней иллюминации</h2></div><div className="tilting-carousel-gallery-grid">{photos.map(photo => <figure key={photo.image}><img src={img(photo.image)} alt={photo.alt} loading="lazy"/></figure>)}</div></div></section>
    <section className="tilting-carousel-cta"><div className="attraction-category-wrap"><span className="eyebrow">Следующий шаг</span><h2>Обсудим цепочную карусель<br/>для вашей площадки</h2><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div></section>
  </div>;
}

function RollerCoasterDetail({ ride }: { ride: Attraction }) {
  const photos = [
    { image: 'roller-coaster-track.jpg', alt: 'Трасса катальных гор в парке' },
    { image: 'roller-coaster-train.jpg', alt: 'Поезд катальных гор с пассажирами' },
    { image: 'roller-coaster-detail.jpg', alt: 'Вагонетки катальных гор на вираже' },
  ];
  const specs = [
    ['01 / ВЫСОТА', 'Варианты высоты', '3,5 / 10 / 11 / 15 м'],
    ['02 / ТРАССА', 'Длина трассы', '100 / 192 / 302 / 400 м'],
    ['03 / ПЛОЩАДКА', 'Размер площадки', '40 × 20 м'],
    ['04 / ВМЕСТИМОСТЬ', 'Посадочные места', '5 вагонеток по 4 человека'],
    ['05 / ПОТОК', 'Теоретическая производительность', 'до 400 человек в час'],
    ['06 / СКОРОСТЬ', 'Максимальная скорость ветра при работе', 'до 15 м/с'],
    ['07 / ПОГОДА', 'Температура эксплуатации', 'от −10 до +45 °C'],
    ['08 / МАССА', 'Вес аттракциона', '60 т'],
    ['09 / МОНТАЖ', 'Способ установки', 'Бесфундаментный'],
    ['10 / ПИТАНИЕ', 'Питающая сеть', '380 В / 3 фазы / 50 Гц / 100 А'],
    ['11 / ПРИВОДЫ', 'Мощность подъемников', '30 кВт'],
    ['12 / ДОСТАВКА', 'Транспортировка', '6–7 еврофур'],
  ];
  return <div className="attraction-detail-page roller-coaster-page">
    <section className="roller-coaster-hero"><div className="attraction-category-wrap"><a className="attraction-category-back" href={`${homeHref}#attractions`}>Главная <span>/</span> Аттракционы</a><div className="roller-coaster-hero-grid"><div className="roller-coaster-hero-copy"><span className="eyebrow">Семейный и экстремальный аттракцион</span><h1>Катальные<br/>горы</h1><p>Спроектируем катальные горы под формат парка: от семейной трассы с плавными виражами до динамичного маршрута для любителей острых ощущений.</p><AttractionCategoryTags ride={ride}/><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div><figure className="roller-coaster-hero-image"><img src={img('roller-coaster-hero.jpg')} alt="Катальные горы с поездом на трассе"/></figure></div></div></section>
    <section className="roller-coaster-facts"><div className="attraction-category-wrap"><div className="roller-coaster-facts-grid"><article><strong>до 15 м</strong><span>варианты высоты трассы</span></article><article><strong>до 400 м</strong><span>длина трассы</span></article><article><strong>20 мест</strong><span>в пяти вагонетках</span></article><article><strong>до 400</strong><span>гостей в час</span></article></div></div></section>
    <section className="roller-coaster-specs"><div className="attraction-category-wrap"><div className="roller-coaster-section-heading"><span className="eyebrow">Технические параметры</span><h2>Конфигурация<br/>под вашу площадку</h2><p>На официальном сайте указаны несколько вариантов высоты и длины трассы. Итоговые показатели зависят от выбранной конфигурации проекта.</p></div><div className="roller-coaster-specs-grid">{specs.map(([label, title, value]) => <article key={label}><span>{label}</span><h3>{title}</h3><p>{value}</p></article>)}</div></div></section>
    <section className="roller-coaster-features"><div className="attraction-category-wrap"><div className="roller-coaster-section-heading"><span className="eyebrow">Особенности аттракциона</span><h2>Динамика, рассчитанная на парк</h2></div><div className="roller-coaster-features-grid"><article><span>01</span><h3>Разные форматы катания</h3><p>Семейная, экстремальная или тематическая горка — маршрут и характер движения подбираются под аудиторию и концепцию парка.</p></article><article><span>02</span><h3>Инженерный расчет</h3><p>Проект учитывает особенности площадки и ветровые нагрузки, а металлоконструкции получают антикоррозийную защиту.</p></article><article><span>03</span><h3>Продуманная эксплуатация</h3><p>Надежные решения и ограниченное количество критичных компонентов помогают сдерживать операционные расходы.</p></article></div></div></section>
    <section className="roller-coaster-gallery"><div className="attraction-category-wrap"><div className="roller-coaster-section-heading"><span className="eyebrow">Галерея</span><h2>Катальные горы в парке</h2></div><div className="roller-coaster-gallery-grid">{photos.map(photo => <figure key={photo.image}><img src={img(photo.image)} alt={photo.alt} loading="lazy"/></figure>)}</div></div></section>
    <section className="roller-coaster-cta"><div className="attraction-category-wrap"><span className="eyebrow">Следующий шаг</span><h2>Обсудим катальные горы для вашей площадки</h2><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div></section>
  </div>;
}

function CosmonautDetail({ ride }: { ride: Attraction }) {
  const specs = [
    ['01 / ВЫСОТА', 'Высота аттракциона', '4 м'],
    ['02 / ПЛОЩАДКА', 'Площадь установки', '95 м²'],
    ['03 / ОГРАЖДЕНИЕ', 'Диаметр по ограждению', '11 м'],
    ['04 / ВМЕСТИМОСТЬ', 'Посадочные места', '16 человек'],
    ['05 / ПОТОК', 'Производительность', 'до 320 человек в час'],
    ['06 / ВРАЩЕНИЕ', 'Частота вращения центра', '10 об/мин'],
    ['07 / КАБИНЫ', 'Частота вращения кабин', '20 об/мин'],
    ['08 / СКОРОСТЬ', 'Скорость движения', 'до 6 м/с'],
    ['09 / МОЩНОСТЬ', 'Установленная мощность', 'не более 25 кВт'],
    ['10 / ПОГОДА', 'Температура эксплуатации', 'от −5 до +35 °C'],
    ['11 / МОНТАЖ', 'Способ установки', 'Без фундамента'],
    ['12 / ДОСТАВКА', 'Транспортировка', '2 еврофуры длиной 13,6 м'],
  ];
  return <div className="attraction-detail-page cosmonaut-page">
    <section className="cosmonaut-hero"><div className="attraction-category-wrap"><a className="attraction-category-back" href={`${homeHref}#attractions`}>Главная <span>/</span> Аттракционы</a><div className="cosmonaut-hero-grid"><div className="cosmonaut-hero-copy"><span className="eyebrow">Экстремальный аттракцион</span><h1>Космонавт</h1><p>Динамичный аттракцион для активного отдыха: кабины вращаются на 360°, чередуя перевороты с плавными покачиваниями. Подходит для тематических парков и площадок развлечений.</p><AttractionCategoryTags ride={ride}/><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div><figure className="cosmonaut-hero-image"><img src={img('cosmonaut-hero.jpg')} alt="Аттракцион «Космонавт» с четырьмя вращающимися кабинами"/></figure></div></div></section>
    <section className="cosmonaut-facts"><div className="attraction-category-wrap"><div className="cosmonaut-facts-grid"><article><strong>360°</strong><span>полное вращение каждой кабины</span></article><article><strong>16</strong><span>посадочных мест за сеанс</span></article><article><strong>до 320</strong><span>гостей в час</span></article><article><strong>до 6 м/с</strong><span>скорость движения</span></article></div></div></section>
    <section className="cosmonaut-specs"><div className="attraction-category-wrap"><div className="cosmonaut-section-heading"><span className="eyebrow">Технические параметры</span><h2>Показатели для проекта и площадки</h2></div><div className="cosmonaut-specs-grid">{specs.map(([label, title, value]) => <article key={label}><span>{label}</span><h3>{title}</h3><p>{value}</p></article>)}</div></div></section>
    <section className="cosmonaut-features"><div className="attraction-category-wrap"><div className="cosmonaut-section-heading"><span className="eyebrow">Особенности аттракциона</span><h2>Полёт с вращениями и контролем</h2></div><div className="cosmonaut-features-grid"><article><span>01</span><h3>Разная динамика движения</h3><p>Кабины совершают полные обороты, сменяя интенсивные перевороты плавными покачиваниями.</p></article><article><span>02</span><h3>Удобная посадка</h3><p>Стальная рама кабин, мягкая поролоновая обивка и ручки предусмотрены для комфорта пассажиров.</p></article><article><span>03</span><h3>Требования к пассажирам</h3><p>Аттракцион предназначен для гостей от 12 лет. Рост пассажира — от 120 см, максимальная нагрузка на одно место — 75 кг.</p></article></div><p className="cosmonaut-safety-note">Для комфортной эксплуатации производитель также отмечает расчёт ветровых нагрузок, простое обслуживание и минимальное количество критичных компонентов.</p></div></section>
    <section className="cosmonaut-gallery"><div className="attraction-category-wrap"><div className="cosmonaut-section-heading"><span className="eyebrow">Галерея</span><h2>Аттракцион в парке</h2></div><figure className="cosmonaut-gallery-image"><img src={img('cosmonaut-detail.jpg')} alt="Кабины аттракциона «Космонавт» с декором в форме ракеты" loading="lazy"/></figure></div></section>
    <section className="cosmonaut-cta"><div className="attraction-category-wrap"><span className="eyebrow">Следующий шаг</span><h2>Обсудим «Космонавт» для вашей площадки</h2><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div></section>
  </div>;
}

function ShipSwingDetail({ ride }: { ride: Attraction }) {
  const specs = [
    ['01 / ВЫСОТА', 'Варианты высоты', '9 / 12 / 14 м'],
    ['02 / ПЛОЩАДКА', 'Размер площадки', '12 × 19 м'],
    ['03 / ВМЕСТИМОСТЬ', 'Посадочные места', '16 / 24 / 40'],
    ['04 / ПОТОК', 'Производительность', 'до 480 человек в час'],
    ['05 / ДВИЖЕНИЕ', 'Угол раскачивания', '120°'],
    ['06 / ПОДВЕС', 'Высота подвеса гондолы', 'от 7,5 м'],
    ['07 / СЕАНС', 'Продолжительность', '5 минут'],
    ['08 / МОЩНОСТЬ', 'Мощность электродвигателей', 'до 55 кВт'],
    ['09 / ПОГОДА', 'Температура эксплуатации', 'от 0 до +45 °C'],
    ['10 / МОНТАЖ', 'Способ установки', 'Без фундамента'],
    ['11 / ДОСТАВКА', 'Транспортировка', '4 еврофуры длиной 13,6 м'],
  ];
  return <div className="attraction-detail-page ship-swing-page">
    <section className="ship-swing-hero"><div className="attraction-category-wrap"><a className="attraction-category-back" href={`${homeHref}#attractions`}>Главная <span>/</span> Аттракционы</a><div className="ship-swing-hero-grid"><div className="ship-swing-hero-copy"><span className="eyebrow">Семейный аттракцион</span><h1>Качели<br/>Корабль</h1><p>Корабль викингов или пиратский галеон — маятниковые качели станут ярким тематическим акцентом парка. Доступны несколько вариантов высоты и вместимости.</p><AttractionCategoryTags ride={ride}/><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div><figure className="ship-swing-hero-image"><img src={img('ship-swing-hero.jpg')} alt="Тематические качели Корабль в вечернем парке"/></figure></div></div></section>
    <section className="ship-swing-facts"><div className="attraction-category-wrap"><div className="ship-swing-facts-grid"><article><strong>9 / 12 / 14 м</strong><span>варианты высоты аттракциона</span></article><article><strong>16 / 24 / 40</strong><span>посадочных мест</span></article><article><strong>до 480</strong><span>гостей в час</span></article><article><strong>120°</strong><span>угол раскачивания</span></article></div></div></section>
    <section className="ship-swing-specs"><div className="attraction-category-wrap"><div className="ship-swing-section-heading"><span className="eyebrow">Технические параметры</span><h2>Вариант под масштаб парка</h2><p>Показатели приведены для вариантов качелей «Корабль» с разной высотой и вместимостью.</p></div><div className="ship-swing-specs-grid">{specs.map(([label, title, value]) => <article key={label}><span>{label}</span><h3>{title}</h3><p>{value}</p></article>)}</div></div></section>
    <section className="ship-swing-features"><div className="attraction-category-wrap"><div className="ship-swing-section-heading"><span className="eyebrow">Особенности аттракциона</span><h2>Тематический образ и продуманная посадка</h2></div><div className="ship-swing-features-grid"><article><span>01</span><h3>Дизайн под концепцию парка</h3><p>Оформление можно адаптировать под тематику проекта: пиратский корабль, корабль викингов и другие образы.</p></article><article><span>02</span><h3>Комфорт пассажиров</h3><p>Сиденья спроектированы для удобной посадки, кресла оснащены плечевой системой фиксации.</p></article><article><span>03</span><h3>Проектирование под площадку</h3><p>Компьютерное моделирование помогает оценить внешний вид и технические параметры, а также совместимость с инфраструктурой.</p></article></div></div></section>
    <section className="ship-swing-gallery"><div className="attraction-category-wrap"><div className="ship-swing-section-heading"><span className="eyebrow">Галерея</span><h2>Качели в оформлении викингов</h2></div><figure className="ship-swing-gallery-image"><img src={img('ship-swing-evening.jpg')} alt="Качели Корабль в тематическом оформлении викингов" loading="lazy"/></figure></div></section>
    <section className="ship-swing-cta"><div className="attraction-category-wrap"><span className="eyebrow">Следующий шаг</span><h2>Обсудим качели «Корабль» для вашей площадки</h2><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div></section>
  </div>;
}

function BenchDetail({ ride }: { ride: Attraction }) {
  const specs = [
    ['01 / ВЫСОТА', 'Высота в рабочем состоянии', '6,55 м'],
    ['02 / ПЛОЩАДКА', 'Габариты площадки', '13,6 × 2,5 м'],
    ['03 / ВМЕСТИМОСТЬ', 'Посадочные места', '18 человек'],
    ['04 / ПОТОК', 'Производительность', 'до 432 человек в час'],
    ['05 / ЦИКЛ', 'Длительность катания', '2,5–3 минуты'],
    ['06 / ВРАЩЕНИЕ', 'Скорость вращения', 'до 23 об/мин'],
    ['07 / МОЩНОСТЬ', 'Мощность приводов', '65 кВт'],
    ['08 / ПОГОДА', 'Температура эксплуатации', 'от −10 до +45 °C'],
    ['09 / МАССА', 'Вес аттракциона', '13,5 т'],
    ['10 / ПИТАНИЕ', 'Питающая сеть', '380 В, 3 фазы'],
    ['11 / МОНТАЖ', 'Способ установки', 'Без фундамента'],
    ['12 / ДОСТАВКА', 'Транспортировка', '1 еврофура длиной 13,6 м'],
  ];
  return <div className="attraction-detail-page bench-page">
    <section className="bench-hero"><div className="attraction-category-wrap"><a className="attraction-category-back" href={`${homeHref}#attractions`}>Главная <span>/</span> Аттракционы</a><div className="bench-hero-grid"><div className="bench-hero-copy"><span className="eyebrow">Семейный универсальный аттракцион</span><h1>Лавочка</h1><p>Новый формат семейного отдыха: гости размещаются рядом, в один ряд, и вместе отправляются в динамичное путешествие. Яркие сиденья и тематический декор помогают аттракциону стать заметной частью парка.</p><AttractionCategoryTags ride={ride}/><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div><figure className="bench-hero-image"><img src={img('bench-hero.jpg')} alt="Семейный аттракцион «Лавочка» с тематическим оформлением"/></figure></div></div></section>
    <section className="bench-facts"><div className="attraction-category-wrap"><div className="bench-facts-grid"><article><strong>18</strong><span>посадочных мест в один ряд</span></article><article><strong>до 432</strong><span>гостей в час</span></article><article><strong>до 23</strong><span>оборотов в минуту</span></article><article><strong>6,55 м</strong><span>высота аттракциона</span></article></div></div></section>
    <section className="bench-specs"><div className="attraction-category-wrap"><div className="bench-section-heading"><span className="eyebrow">Технические параметры</span><h2>Компактный формат<br/>с высокой пропускной способностью</h2></div><div className="bench-specs-grid">{specs.map(([label, title, value]) => <article key={label}><span>{label}</span><h3>{title}</h3><p>{value}</p></article>)}</div></div></section>
    <section className="bench-features"><div className="attraction-category-wrap"><div className="bench-section-heading"><span className="eyebrow">Особенности аттракциона</span><h2>Впечатления в общей компании</h2></div><div className="bench-features-grid"><article><span>01</span><h3>Едут вместе</h3><p>Расположение кресел одним рядом создаёт ощущение общего путешествия и помогает гостям разделить впечатления.</p></article><article><span>02</span><h3>Продуманная фиксация</h3><p>Эргономичные сиденья оснащены плечевой системой фиксации пассажиров.</p></article><article><span>03</span><h3>Дизайн под проект</h3><p>Тематическое оформление, яркая цветовая схема и подсветка подбираются с учётом концепции парка.</p></article></div><p className="bench-rider-note">Условия допуска: дети от 6 до 12 лет ростом выше 120 см — в сопровождении взрослых; посетители выше 140 см — самостоятельно.</p></div></section>
    <section className="bench-gallery"><div className="attraction-category-wrap"><div className="bench-section-heading"><span className="eyebrow">Галерея</span><h2>Днём и в вечерней подсветке</h2></div><div className="bench-gallery-grid"><figure className="bench-gallery-day"><img src={img('bench-hero.jpg')} alt="Аттракцион «Лавочка» в дневном оформлении" loading="lazy"/></figure><figure className="bench-gallery-night"><img src={img('bench-night-concept.png')} alt="Аттракцион «Лавочка» с ярким тематическим декором и иллюминацией" loading="lazy"/></figure></div></div></section>
    <section className="bench-cta"><div className="attraction-category-wrap"><span className="eyebrow">Следующий шаг</span><h2>Обсудим «Лавочку» для вашей площадки</h2><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div></section>
  </div>;
}

function TopSpinDetail({ ride }: { ride: Attraction }) {
  const specs = [
    ['01 / ВЫСОТА', 'Высота аттракциона', '7 м'],
    ['02 / ПЛОЩАДКА', 'Размер площадки', '6,6 × 4 м'],
    ['03 / ВМЕСТИМОСТЬ', 'Посадочные места', '12 человек'],
    ['04 / ПОТОК', 'Производительность', 'до 288 человек в час'],
    ['05 / ДВИЖЕНИЕ', 'Угол раскачивания', '360°'],
    ['06 / ОСЬ', 'Высота оси вращения блока кресел', '4 м'],
    ['07 / СЕАНС', 'Продолжительность', '2,5–3 минуты'],
    ['08 / МОЩНОСТЬ', 'Мощность приводов', '25 кВт'],
    ['09 / ПОГОДА', 'Температура эксплуатации', 'от −10 до +45 °C'],
    ['10 / МОНТАЖ', 'Способ установки', 'Без фундамента'],
    ['11 / ДОСТАВКА', 'Транспортировка', '2 еврофуры длиной 13,6 м'],
  ];
  return <div className="attraction-detail-page top-spin-page">
    <section className="top-spin-hero"><div className="attraction-category-wrap"><a className="attraction-category-back" href={`${homeHref}#attractions`}>Главная <span>/</span> Аттракционы</a><div className="top-spin-hero-grid"><div className="top-spin-hero-copy"><span className="eyebrow">Экстремальный аттракцион</span><h1>Топ Спин</h1><p>Качели с переворотом 360° для тематических парков и парков развлечений. Блок кресел раскачивается и вращается, создавая динамичный аттракцион с выразительным силуэтом.</p><AttractionCategoryTags ride={ride}/><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div><figure className="top-spin-hero-image"><img src={img('top-spin-hero.jpg')} alt="Пассажиры в блоке кресел аттракциона «Топ Спин»"/></figure></div></div></section>
    <section className="top-spin-facts"><div className="attraction-category-wrap"><div className="top-spin-facts-grid"><article><strong>360°</strong><span>полный оборот блока кресел</span></article><article><strong>12</strong><span>посадочных мест</span></article><article><strong>до 288</strong><span>гостей в час</span></article><article><strong>7 м</strong><span>высота аттракциона</span></article></div></div></section>
    <section className="top-spin-specs"><div className="attraction-category-wrap"><div className="top-spin-section-heading"><span className="eyebrow">Технические параметры</span><h2>Компактный аттракцион<br/>с переворотом 360°</h2></div><div className="top-spin-specs-grid">{specs.map(([label, title, value]) => <article key={label}><span>{label}</span><h3>{title}</h3><p>{value}</p></article>)}</div></div></section>
    <section className="top-spin-features"><div className="attraction-category-wrap"><div className="top-spin-section-heading"><span className="eyebrow">Особенности аттракциона</span><h2>Динамика, фиксация, тематический дизайн</h2></div><div className="top-spin-features-grid"><article><span>01</span><h3>Переворот на 360°</h3><p>Кресельный блок совершает полный оборот, добавляя движению качелей экстремальную динамику.</p></article><article><span>02</span><h3>Анатомическая посадка</h3><p>Форма кресел разработана для удобного размещения пассажиров и снижения нагрузки на спину и шею.</p></article><article><span>03</span><h3>Фиксация и оформление</h3><p>Плечевые удерживающие системы фиксируют пассажиров. Внешний вид можно тематически оформить под концепцию парка.</p></article></div><p className="top-spin-rider-note">Условия допуска: дети от 6 до 12 лет ростом выше 120 см — в сопровождении взрослых; посетители выше 140 см — самостоятельно.</p></div></section>
    <section className="top-spin-gallery"><div className="attraction-category-wrap"><div className="top-spin-section-heading"><span className="eyebrow">Галерея</span><h2>Топ Спин в вечернем парке</h2></div><figure className="top-spin-gallery-image"><img src={img('top-spin-evening.jpg')} alt="Аттракцион «Топ Спин» в вечерней иллюминации" loading="lazy"/></figure></div></section>
    <section className="top-spin-cta"><div className="attraction-category-wrap"><span className="eyebrow">Следующий шаг</span><h2>Обсудим «Топ Спин» для вашей площадки</h2><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div></section>
  </div>;
}

function AttractionDetailPage({ slug }: { slug: string }) {
  const ride = attractions.find(item => item.slug === slug);
  useEffect(() => { document.title = ride ? `${ride.title} — ГоркиLand` : 'Аттракцион не найден — ГоркиLand'; }, [ride]);
  if (!ride) return <div className="attraction-detail-page"><div className="attraction-category-wrap"><span className="eyebrow">Каталог решений</span><h1>Аттракцион не найден</h1><a className="text-link" href={`${homeHref}#attractions`}>Вернуться к каталогу <Icon name="arrow"/></a></div></div>;
  if (ride.slug === 'ferris-wheel') return <FerrisWheelDetail ride={ride}/>;
  if (ride.slug === 'autodrom') return <AutodromDetail ride={ride}/>;
  if (ride.slug === 'swings-360') return <GiantSwingsDetail ride={ride}/>;
  if (ride.slug === 'chain-carousel-lift') return <ChainCarouselLiftDetail ride={ride}/>;
  if (ride.slug === 'observation-tower') return <ObservationTowerDetail ride={ride}/>;
  if (ride.slug === 'saucer') return <SaucerDetail ride={ride}/>;
  if (ride.slug === 'tilting-chain-carousel') return <TiltingChainCarouselDetail ride={ride}/>;
  if (ride.slug === 'roller-coaster') return <RollerCoasterDetail ride={ride}/>;
  if (ride.slug === 'cosmonaut') return <CosmonautDetail ride={ride}/>;
  if (ride.slug === 'ship-swing') return <ShipSwingDetail ride={ride}/>;
  if (ride.slug === 'bench') return <BenchDetail ride={ride}/>;
  if (ride.slug === 'top-spin') return <TopSpinDetail ride={ride}/>;
  return <div className="attraction-detail-page"><div className="attraction-category-wrap"><a className="attraction-category-back" href={`${homeHref}#attractions`}>Главная <span>/</span> Аттракционы</a><div className="attraction-detail-layout"><div className="attraction-detail-copy"><span className="eyebrow">Аттракцион</span><h1>{ride.title}</h1><p>{ride.note}</p><span className="attraction-detail-label">Категории</span><AttractionCategoryTags ride={ride}/><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div><figure className="attraction-detail-image"><img src={img(ride.image)} alt={ride.title}/></figure></div></div></div>;
}

function About() { return <section className="section about-section" id="about"><div className="section-wrap"><div className="about-grid"><div className="about-copy"><p className="large-copy">От первых эскизов<br className="about-and-break"/> и расчётов до монтажа<br className="about-and-break"/> и пусконаладки — команда проходит вместе с заказчиком весь путь.</p><p>Компания «ГоркиLand» развивает производство<br className="about-and-break"/> и инженерную экспертизу, чтобы создавать решения<br className="about-and-break"/> для парков разного масштаба<br className="about-and-break"/> и характера.</p><a className="text-link" href={companyHref}>Подробнее о компании <Icon name="arrow"/></a><div className="about-fact"><span>01</span><p>Проектирование<br/>и конструкторская проработка</p><span>02</span><p>Изготовление<br/>и контрольная сборка</p><span>03</span><p>Монтаж<br/>и запуск на площадке</p></div></div><figure className="about-photo"><img src={img('производство-3.jpg')} alt="Специалист ГоркиLand работает на производстве" loading="lazy"/><figcaption>Производственная площадка ГоркиLand</figcaption></figure></div></div></section>; }

function CompanyPage() {
  useEffect(() => { document.title = 'О компании — ГоркиLand'; }, []);
  const strengths = [
    { number: '01', title: 'Собственное конструкторское бюро и промышленный дизайн', text: 'Разрабатываем конструкцию и инженерные решения, сопровождаем изготовление и учитываем особенности площадки.' },
    { number: '02', title: 'Собственное производство', text: 'Производственные площадки и оборудование позволяют выполнять операции от раскроя металла до выпуска готового аттракциона.' },
    { number: '03', title: 'Контроль качества', text: 'Проверка изделий на этапах производства и обязательная контрольная сборка аттракциона перед отправкой на площадку.' },
    { number: '04', title: 'Сертификация и документы', text: 'Сопровождение сертификации и эксплуатационная документация на русском языке в соответствии с ТР ЕАЭС 038/2016.' },
    { number: '05', title: 'Прозрачность на всех этапах реализации', text: 'Понятные условия договора и фиксированная цена помогают планировать расходы без скрытых платежей. Точно выполняем обязательства и информируем о ходе работ на каждом этапе.' },
    { number: '06', title: 'Доставка', text: 'Организуем логистику по России и за её пределами без таможенных платежей и комиссий, связанных со сложным оформлением и рисками задержек. Отгружаем готовый комплекс целиком или партиями по мере изготовления элементов аттракциона.' },
  ];
  const stages = [
    ['Проектируем', 'Прорабатываем конструкцию, инженерные решения и внешний вид с учётом задачи заказчика.'],
    ['Производим', 'Изготавливаем конструкции и декоративные элементы, контролируем качество и выполняем контрольную сборку.'],
    ['Доставляем', 'Организуем логистику по России и за её пределами; отгружаем готовый комплекс или отдельные элементы.'],
    ['Запускаем', 'Сопровождаем монтаж и ввод аттракциона в эксплуатацию на площадке заказчика.'],
  ];
  return <div className="company-page" id="top">
    <section className="company-hero"><div className="company-wrap"><div className="company-top"><nav aria-label="Хлебные крошки"><a href={`${homeHref}#top`}>Главная</a><span>/</span><span>О компании</span></nav><a className="text-link" href={`${homeHref}#contacts`}>Связаться с нами <Icon name="arrow"/></a></div><span className="company-eyebrow">Инженерно-производственная компания</span><h1>О компании</h1><p>ГоркиLand проектирует и производит аттракционы, разрабатывает инженерные решения и создаёт комплексные проекты для парков, городских пространств и торгово-развлекательных центров.</p></div></section>
    <section className="company-facts" aria-label="ГоркиLand в цифрах"><div className="company-wrap"><div><strong>25</strong><span>лет опыта команды<br/>в отрасли</span></div><div><strong>70+</strong><span>авторских разработок<br/>главного конструктора</span></div><div><strong>038/2016</strong><span>полное соответствие<br/>Техническому регламенту</span></div></div></section>
    <section className="company-credentials"><div className="company-wrap"><div className="company-credentials-copy"><span className="company-label">КОМАНДА И ОТРАСЛЕВОЙ ОПЫТ</span><p className="company-credentials-lead">Коллектив компании ООО «Лабораттория» — это команда профессионалов с 25-летним опытом в сфере проектирования и производства аттракционов для парков развлечений, городских общественных пространств и торгово-развлекательных центров. Мы входим в число ведущих производителей аттракционов в России и продолжаем развиваться, опираясь на проверенные решения и современные технологии.</p><p className="company-credentials-secondary">Компания является членом профильных ассоциаций парков России и производителей аттракционов и ежегодно принимает участие в выставках РАППА и Park Season, что позволяет быть в курсе новейших тенденций, технологий и стандартов безопасности.</p></div></div></section>
    <section className="company-videos"><div className="company-wrap"><div className="company-section-heading company-video-heading"><h2>Люди и процессы</h2></div><div className="company-video-grid">{['О компании ГоркиLand', 'Производство и контроль качества'].map((title, index) => <div className="company-video-slot" key={title} aria-label={`Место для видео: ${title}`}><span className="company-video-index">0{index + 1} / ВИДЕО</span><span className="company-video-play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="m9 6 9 6-9 6V6Z"/></svg></span><div><span>Видео добавим позже</span><h3>{title}</h3></div></div>)}</div></div></section>
    <section className="company-mission"><div className="company-wrap company-mission-grid"><article className="company-mission-panel"><span className="company-label">Наша миссия</span><h2>Проектировать и производить <strong>безопасные аттракционы из современных материалов</strong> с гарантированно максимальным сроком службы.</h2></article><article className="company-mission-panel company-goal-panel"><span className="company-label">Наша цель</span><p>Последовательно развиваться, внедрять новые инженерные и управленческие решения и быть частью проекта «благоустроенная Россия», создавая комфортные и современные пространства для отдыха.</p></article></div></section>
    <section className="company-strengths"><div className="company-wrap"><div className="company-section-heading"><span>Компетенции</span><h2>Ведём проект<br/>от идеи до площадки</h2></div><div className="company-strength-grid">{strengths.map(item => <article key={item.number}><span>{item.number}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}</div></div></section>
    <section className="company-process"><div className="company-wrap"><div className="company-section-heading"><span>Полный цикл</span><h2>Как проект<br/>проходит путь</h2></div><div className="company-stage-list">{stages.map(([title, text], index) => <article key={title}><span>0{index + 1}</span><div><h3>{title}</h3><p>{text}</p></div></article>)}</div></div></section>
    <Contacts/>
  </div>;
}

function Attractions() {
  return <section className="section attractions-section" id="attractions"><div className="section-wrap"><SectionHeading eyebrow="Каталог решений" title="Аттракционы"/><div className="attraction-grid">{attractions.map((ride, index) => <AttractionCard key={ride.slug} ride={ride} index={index}/>)}</div><div className="catalog-foot"><span>Выберите аттракцион, чтобы узнать больше</span></div></div></section>;
}

function News() { return <section className="section news-section" id="news"><div className="section-wrap"><SectionHeading eyebrow="События и проекты" title={<>Новости производства<br/>и парков</>} description="Что происходит на площадках и в парках, где работают аттракционы ГоркиLand."/><div className="news-grid">{news.map((item, i) => <article className={`news-card news-${i + 1}`} key={item.title}><a href={item.url} target="_blank" rel="noreferrer" className="news-image" aria-label={`Открыть новость: ${item.title}`}><img src={img(item.image)} alt="" loading="lazy"/><span className="card-open"><Icon name="arrow"/></span></a><time>{item.date}</time><h3>{item.title}</h3><p>{item.text}</p><a className="text-link" href={item.url} target="_blank" rel="noreferrer">Читать новость <Icon name="arrow"/></a></article>)}</div><a className="text-link news-all-link" href={newsHref}>Читать все новости <Icon name="arrow"/></a></div></section>; }

function NewsArchivePage() {
  return <div className="news-archive-page"><section className="news-archive-hero"><div className="news-archive-wrap"><div className="news-archive-top"><nav className="news-archive-breadcrumb" aria-label="Хлебные крошки"><a href={`${homeHref}#top`}>Главная</a><span aria-hidden="true">/</span><span>Новости</span></nav><a className="text-link" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div><h1>Новости</h1><p>Новости производства и парков ГоркиLand.</p></div></section><section className="news-archive-library" aria-label="Все новости"><div className="news-archive-wrap"><div className="news-archive-grid">{news.map(item => <article className="news-archive-card" key={item.title}><a className="news-archive-image" href={item.url} target="_blank" rel="noreferrer" aria-label={`Открыть новость: ${item.title}`}><img src={img(item.image)} alt="" loading="lazy"/><span className="card-open"><Icon name="arrow"/></span></a><time>{item.date}</time><h2>{item.title}</h2><p>{item.text}</p><a className="text-link" href={item.url} target="_blank" rel="noreferrer">Читать новость <Icon name="arrow"/></a></article>)}</div><a className="text-link news-archive-home" href={`${homeHref}#news`}>Вернуться к новостям на главной <Icon name="arrow"/></a><footer className="site-footer news-archive-footer"><a href={`${homeHref}#top`} className="footer-logo"><img src={img('gorkiland-logo-light.svg')} alt="ГоркиLand"/></a><span>© ГоркиLand · Инженерно-производственная компания</span><div><a href={`${homeHref}#contacts`}>Контакты</a><a href="tel:+78005059980">8 800 505-99-80</a></div></footer></div></section></div>;
}

function UsefulPage() {
  const [category, setCategory] = useState('Все материалы');
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Полезное — статьи об аттракционах | ГоркиLand';
    let description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const createdDescription = !description;
    if (!description) { description = document.createElement('meta'); description.name = 'description'; document.head.append(description); }
    const previousDescription = description.content;
    description.content = 'Статьи ГоркиLand о выборе, покупке и эксплуатации аттракционов, производстве и создании парков.';
    return () => { document.title = previousTitle; if (description) { if (createdDescription) description.remove(); else description.content = previousDescription; } };
  }, []);
  const categories = ['Все материалы', 'Выбор и покупка', 'Аттракционы', 'Производство и технологии', 'Проекты и индустрия'];
  const filtered = category === 'Все материалы' ? usefulArticles : usefulArticles.filter(article => article.category === category);
  return <div className="useful-page"><section className="useful-hero"><div className="useful-wrap"><div className="useful-hero-top"><nav className="useful-breadcrumb" aria-label="Хлебные крошки"><a href={`${homeHref}#top`}>Главная</a><span aria-hidden="true">/</span><span>Полезное</span></nav><a className="text-link" href={`${homeHref}#contacts`}>Рассчитать проект <Icon name="arrow"/></a></div><h1>Полезное</h1><p className="useful-lead"><span>Как выбрать и купить аттракционы</span>: полезные статьи от производителя ГоркиLand.</p><p className="useful-summary">Материалы о выборе, покупке и эксплуатации аттракционов, производстве и создании парков.</p><div className="useful-hero-index"><span>Материалы для тех, кто создаёт парки</span><span>01 — 13</span></div></div></section><section className="useful-library" aria-labelledby="useful-library-title"><div className="useful-wrap"><div className="useful-library-heading"><div><h2 id="useful-library-title">Материалы для парка</h2></div></div><div className="useful-filters" role="group" aria-label="Фильтр статей по теме">{categories.map(item => <button key={item} type="button" className={category === item ? 'active' : ''} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div><div className="useful-grid">{filtered.map((article, index) => <article className={`useful-card useful-card-${index + 1}`} key={article.title}><a href={article.href} target="_blank" rel="noreferrer" aria-label={`Читать статью: ${article.title}`}><span className={`useful-card-image ${article.image ? '' : 'useful-card-cover'}`}>{article.image && <img src={img(article.image)} alt="" loading="lazy"/>}{!article.image && <span className="useful-cover-art" aria-hidden="true"><i/><b>{article.category}</b></span>}<span className="useful-card-number">{String(usefulArticles.indexOf(article) + 1).padStart(2, '0')}</span><span className="card-open"><Icon name="arrow"/></span></span><span className="useful-card-category">{article.category}</span><h3>{article.title}</h3><p>{article.text}</p><span className="text-link">Читать статью <Icon name="arrow"/></span></a></article>)}</div><div className="useful-bottom-cta"><p>Есть вопрос по вашему проекту?</p><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить задачу <Icon name="arrow"/></a></div><footer className="site-footer useful-footer"><a href={`${homeHref}#top`} className="footer-logo"><img src={img('gorkiland-logo-white.svg')} alt="ГоркиLand"/></a><span>© ГоркиLand · Инженерно-производственная компания</span><div><a href={`${homeHref}#top`}>На главную</a><a href="tel:+78005059980">8 800 505-99-80</a></div></footer></div></section></div>;
}

type Topology = { objects: { countries: { type: string; geometries: unknown[] } } };
function Geography() {
  const [selected, setSelected] = useState(0);
  const [activePointId, setActivePointId] = useState<number | null>(null);
  const [filter, setFilter] = useState('Все проекты');
  const mapRef = useRef<SVGSVGElement>(null);
  const zoomMap = useCallback((factor: number, clientX?: number, clientY?: number) => {
    const map = mapRef.current;
    const screenMatrix = map?.getScreenCTM();
    if (!map || !screenMatrix) return false;
    const box = map.viewBox.baseVal;
    const rect = map.getBoundingClientRect();
    const screenPoint = map.createSVGPoint();
    screenPoint.x = clientX ?? rect.left + rect.width / 2;
    screenPoint.y = clientY ?? rect.top + rect.height / 2;
    const focus = screenPoint.matrixTransform(screenMatrix.inverse());
    const width = Math.max(180, Math.min(1000, box.width * factor));
    if (Math.abs(width - box.width) < 0.5) return false;
    const height = box.height * width / box.width;
    const ratioX = Math.max(0, Math.min(1, (focus.x - box.x) / box.width));
    const ratioY = Math.max(0, Math.min(1, (focus.y - box.y) / box.height));
    const x = Math.max(0, Math.min(1000 - width, focus.x - ratioX * width));
    const y = Math.max(0, Math.min(520 - height, focus.y - ratioY * height));
    const viewBox = `${x} ${y} ${width} ${height}`;
    gsap.killTweensOf(map);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) map.setAttribute('viewBox', viewBox);
    else gsap.to(map, { attr: { viewBox }, duration: 0.22, ease: 'power2.out', overwrite: true });
    return true;
  }, []);
  const resetMap = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    gsap.killTweensOf(map);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) map.setAttribute('viewBox', '0 0 1000 520');
    else gsap.to(map, { attr: { viewBox: '0 0 1000 520' }, duration: 0.38, ease: 'power2.out', overwrite: true });
  }, []);
  const worldMap = useMemo(() => {
    const topo = world as unknown as Topology;
    return feature(topo as never, topo.objects.countries as never) as unknown as { type: 'FeatureCollection'; features: Feature<Geometry>[] };
  }, []);
  const projection = useMemo(() => geoNaturalEarth1().fitExtent([[12, 18], [988, 502]], worldMap), [worldMap]);
  const path = useMemo(() => geoPath(projection), [projection]);
  const filtered = filter === 'Все проекты' ? projects : projects.filter(p => p.detail.toLowerCase().includes(filter.toLowerCase()));
  const projectPointIds = [71, 70, 72, 47, 73, 3];
  const activePoint = projectMapPoints.find(point => point.id === activePointId);
  const selectProject = (index: number) => { setSelected(index); setActivePointId(projectPointIds[index]); };
  const selectMapPoint = (pointId: number) => {
    setActivePointId(pointId);
    const projectIndex = projectPointIds.indexOf(pointId);
    setSelected(projectIndex);
  };
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (activePointId === null) {
      resetMap();
      return;
    }
    const point = projectMapPoints.find(item => item.id === activePointId);
    const xy = point && projection(point.coords);
    if (!xy) return;
    const viewBox = `${xy[0] - 260} ${xy[1] - 140} 520 280`;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      map.setAttribute('viewBox', viewBox);
      return;
    }
    gsap.to(map, { attr: { viewBox }, duration: 0.72, ease: 'power2.inOut', overwrite: true });
  }, [activePointId, projection, resetMap]);
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const onWheel = (event: WheelEvent) => {
      const changed = zoomMap(event.deltaY < 0 ? 0.86 : 1.16, event.clientX, event.clientY);
      if (changed) event.preventDefault();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === '+' || event.key === '=') { event.preventDefault(); zoomMap(0.8); }
      if (event.key === '-' || event.key === '_') { event.preventDefault(); zoomMap(1.25); }
      if (event.key === '0') { event.preventDefault(); setActivePointId(null); resetMap(); }
      if (event.target === map && event.key.startsWith('Arrow')) {
        event.preventDefault();
        const box = map.viewBox.baseVal;
        const step = box.width * 0.08;
        const x = box.x + (event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0);
        const y = box.y + (event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0);
        const padX = box.width >= 999 ? 90 : 0;
        const padY = box.height >= 519 ? 46 : 0;
        gsap.killTweensOf(map);
        map.setAttribute('viewBox', `${Math.max(-padX, Math.min(1000 - box.width + padX, x))} ${Math.max(-padY, Math.min(520 - box.height + padY, y))} ${box.width} ${box.height}`);
      }
    };
    let drag: { pointerId: number; startX: number; startY: number; x: number; y: number; width: number; height: number } | null = null;
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || !(event.target instanceof Element) || event.target.closest('.map-pin, .map-balloon-close')) return;
      const box = map.viewBox.baseVal;
      if (!Number.isFinite(box.width) || !Number.isFinite(box.height) || box.width <= 0 || box.height <= 0) { resetMap(); return; }
      drag = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, x: box.x, y: box.y, width: box.width, height: box.height };
      gsap.killTweensOf(map);
      map.setPointerCapture(event.pointerId);
      map.classList.add('is-panning');
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      const rect = map.getBoundingClientRect();
      const scale = Math.min(rect.width / drag.width, rect.height / drag.height);
      if (!Number.isFinite(scale) || scale <= 0 || drag.width <= 0 || drag.height <= 0) return;
      const x = drag.x - (event.clientX - drag.startX) / scale;
      const y = drag.y - (event.clientY - drag.startY) / scale;
      const padX = drag.width >= 999 ? 90 : 0;
      const padY = drag.height >= 519 ? 46 : 0;
      map.setAttribute('viewBox', `${Math.max(-padX, Math.min(1000 - drag.width + padX, x))} ${Math.max(-padY, Math.min(520 - drag.height + padY, y))} ${drag.width} ${drag.height}`);
    };
    const onPointerUp = (event: PointerEvent) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      drag = null;
      map.classList.remove('is-panning');
      if (map.hasPointerCapture(event.pointerId)) map.releasePointerCapture(event.pointerId);
    };
    map.addEventListener('wheel', onWheel, { passive: false });
    map.addEventListener('keydown', onKeyDown);
    map.addEventListener('pointerdown', onPointerDown);
    map.addEventListener('pointermove', onPointerMove);
    map.addEventListener('pointerup', onPointerUp);
    map.addEventListener('pointercancel', onPointerUp);
    return () => {
      map.removeEventListener('wheel', onWheel);
      map.removeEventListener('keydown', onKeyDown);
      map.removeEventListener('pointerdown', onPointerDown);
      map.removeEventListener('pointermove', onPointerMove);
      map.removeEventListener('pointerup', onPointerUp);
      map.removeEventListener('pointercancel', onPointerUp);
    };
  }, [resetMap, zoomMap]);
  const changeFilter = (nextFilter: string) => {
    setFilter(nextFilter);
    const nextProjects = nextFilter === 'Все проекты' ? projects : projects.filter(p => p.detail.toLowerCase().includes(nextFilter.toLowerCase()));
    if (!nextProjects.some(p => projects.indexOf(p) === selected) && nextProjects[0]) selectProject(projects.indexOf(nextProjects[0]));
  };
  return <section className="section geography-section" id="geography"><div className="section-wrap"><SectionHeading title="География проектов"/><div className="geo-layout"><div className="map-panel"><div className="map-controls"><span>Карта проектов</span><div className="map-actions"><select aria-label="Фильтр проектов" value={filter} onChange={e => changeFilter(e.target.value)}><option>Все проекты</option><option>открыто</option><option>установке</option></select><button type="button" aria-label="Приблизить карту" onClick={() => zoomMap(0.8)}>+</button><button type="button" aria-label="Отдалить карту" onClick={() => zoomMap(1.25)}>−</button><button type="button" aria-label="Сбросить масштаб карты" onClick={() => { setActivePointId(null); resetMap(); }}>Сброс</button></div></div><svg ref={mapRef} className="russia-map" viewBox="0 0 1000 520" role="group" tabIndex={0} aria-label="Интерактивная карта мира. Колёсико мыши приближает карту к курсору; клавиши плюс и минус меняют масштаб, ноль сбрасывает." aria-describedby="map-help"><defs><pattern id="mapdots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#d4d4d4"/></pattern></defs>{worldMap && <path d={path(worldMap) || ''} fill="url(#mapdots)" stroke="#b8b8b8" strokeWidth="1.4" aria-hidden="true"/>}{projectMapPoints.map(point => { const xy = projection(point.coords); if (!xy) return null; const projectIndex = projectPointIds.indexOf(point.id); const isActive = activePointId === point.id; return <g key={point.id} className={`map-pin ${isActive ? 'active' : ''}`} transform={`translate(${xy[0]},${xy[1]})`} onClick={() => selectMapPoint(point.id)} role="button" tabIndex={0} aria-pressed={isActive} aria-label={point.description.replace(' | ', ', ')} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectMapPoint(point.id); } }}><circle className="pin-halo" r={projectIndex >= 0 ? 14 : 8}/><circle className="pin-dot" r={projectIndex >= 0 ? 5 : 3}/></g>; })}{activePoint && (() => { const xy = projection(activePoint.coords); if (!xy) return null; const [title, address = ''] = activePoint.description.split(' | '); return <g className="map-balloon" aria-label={`${title}. ${address}`}><foreignObject x={xy[0] - 240} y={xy[1] - 135} width="480" height="84"><div className="map-balloon-card"><span>{title}</span>{address && <span>{address}</span>}</div></foreignObject><g className="map-balloon-close" role="button" tabIndex={0} aria-label="Закрыть адрес" onClick={() => setActivePointId(null)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActivePointId(null); } }} transform={`translate(${xy[0] + 220},${xy[1] - 116})`}><circle r="13"/><path d="m-5 -5 10 10m0-10-10 10"/></g></g>; })()}</svg><span id="map-help" className="sr-only">Для масштабирования используйте колесо мыши, кнопки плюс и минус или клавиши плюс и минус.</span><div className="map-caption"><span><i/> Проекты ГоркиLand</span><span>Наведите на точку, чтобы узнать о проекте</span></div></div><div className="project-list"><div className="project-list-top"><span>Города и проекты</span></div>{filtered.map(p => { const idx = projects.indexOf(p); return <button key={p.park} onClick={() => selectProject(idx)} className={`project-row ${idx === selected ? 'active' : ''}`} aria-pressed={idx === selected}><span className="project-city">{p.city}</span><span className="project-place">{p.park}<small>{p.detail}</small></span><Icon name="arrow"/>{idx === selected && <span className="project-photo"><img src={img(p.image)} alt={`Аттракцион проекта ${p.park}`} loading="lazy"/></span>}</button>; })}<a className="text-link" href="https://gorkiland.ru/novosti" target="_blank" rel="noreferrer">Подробнее о проектах <Icon name="arrow"/></a></div></div></div></section>;
}

function Production() { return <section className="production-section" id="production"><div className="production-image"><img src={img('laser-cutting.jpg')} alt="Лазерная резка металлической детали на производстве ГоркиLand" loading="lazy"/></div><div className="production-overlay"/><div className="production-content"><h2>Каждая деталь<br/>работает на<br/>впечатление</h2><p>Покажем, как идея проходит путь<br/>до готовой конструкции.</p><a className="button button-orange" href="#contacts">Записаться на экскурсию <Icon name="arrow"/></a></div></section>; }

function FiberglassPromo() { return <section className="fiberglass-promo" aria-labelledby="fiberglass-promo-title"><img className="fiberglass-promo-image" src={img('fiberglass-production.jpg')} alt="Световые арт-объекты из стеклопластика в парке" loading="lazy"/><div className="fiberglass-promo-overlay"/><div className="fiberglass-promo-content"><h2 id="fiberglass-promo-title">Производство фигур<br/>и арт-объектов<br/>из стеклопластика</h2><p><strong>Производим:</strong> фигуры для аттракционов, ростовые новогодние фигуры, арт-объекты</p><a className="button button-orange" href={fiberglassHref}>Подробнее <Icon name="arrow"/></a></div></section>; }

function Partners() { const images=['parkseason-expo.png','orion.png','skazochnyi-bor.png','minny-gorodok.webp','raappa.webp','sapir.png','parki-izhevska.png','skazka.webp','park-gorkogo.png','city-mall.gif','park-infrastructure.png','sedmoe-nebo.png']; return <section className="section partners-section" id="partners"><div className="section-wrap"><SectionHeading title={<>Нас объединяет<br/>индустрия<br/>впечатлений</>} description="Наши партнёры"/><div className="partner-grid">{partners.map((name, i) => <div className={`partner-tile partner-${i + 1}`} key={name}><img src={img(`partners/${images[i]}`)} alt={name} loading="lazy"/></div>)}</div></div></section>; }

function Parks() { return <section className="section parks-section" id="parks"><div className="section-wrap"><div className="park-feature"><div className="park-image"><img src={img('park-concept.jpg')} alt="Концептуальная визуализация паркового пространства" loading="lazy"/></div><div className="park-copy"><h2>Пространство,<br/>в котором<br/>хочется<br/>остаться</h2><p>Комплексные проекты для парковых зон, где мы создаем единую тематическую концепцию, объединяя несколько объектов в гармоничное пространство.</p><a className="button button-orange" href="mailto:sales@gorkiland.ru">Обсудить проект <Icon name="arrow"/></a><span className="park-caption">От идеи — к месту встреч и новых впечатлений</span></div></div></div></section>; }

function FiberglassPage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Производство фигур и арт-объектов из стеклопластика | ГоркиLand';
    let description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const createdDescription = !description;
    if (!description) { description = document.createElement('meta'); description.name = 'description'; document.head.append(description); }
    const previousDescription = description.content;
    description.content = 'Производство фигур для аттракционов, ростовых новогодних фигур и арт-объектов из стеклопластика.';
    return () => { document.title = previousTitle; if (description) { if (createdDescription) description.remove(); else description.content = previousDescription; } };
  }, []);
  const benefits = [
    { title: 'Лёгкость и прочность', text: 'Изделия из стеклопластика значительно легче металлических аналогов, что упрощает монтаж и снижает нагрузку на конструкции. При этом они обладают высокой прочностью и устойчивы к механическим повреждениям.' },
    { title: 'Безграничные возможности дизайна и яркие цвета', text: 'Стеклопластик позволяет воплощать самые смелые и детализированные идеи. Мы создаём масштабные фигуры со сложными формами и мелкими элементами, которые будут привлекать внимание посетителей.' },
    { title: 'Долговечность и всепогодность', text: 'Материал не ржавеет, не гниёт и не боится ни палящего солнца, ни сильных морозов (от -50 до +50 °C). Объекты сохраняют свой первоначальный вид и цвет, не требуя сложного ухода.' },
  ];
  const steps = [
    { title: 'Создание мастер-модели', text: 'Создаём основу будущего изделия из лёгкого пенопласта, затем вручную формируем сложную форму, покрывая её слоями стеклопластика. После затвердевания мы тщательно шлифуем и шпаклюем модель, доводя её до совершенства.' },
    { title: 'Изготовление матрицы', text: 'С готовой модели снимаем прочную и идеально гладкую форму-матрицу. Именно в ней будут «отливаться» все последующие изделия, гарантируя их полную идентичность и безупречное качество поверхности.' },
    { title: 'Производство изделий', text: 'В подготовленную матрицу вручную укладывается стеклоткань и пропитывается специальной смолой. Сложные объекты (например, с подсветкой) мы собираем из нескольких частей, а затем тщательно дорабатываем каждый шов и деталь.' },
    { title: 'Финишная отделка', text: 'В покрасочном цехе изделия проходят тщательную подготовку: шлифовку и грунтовку. После этого наши колористы наносят финишное покрытие стойкими красками, которые защищают изделие и придают ему завершённый, яркий вид.' },
  ];
  return <div className="fiberglass-page"><section className="fiberglass-detail-hero"><img src={img('fiberglass-production.jpg')} alt="Световые арт-объекты из стеклопластика в парке"/><div className="fiberglass-detail-shade"/><div className="fiberglass-detail-hero-content"><a className="fiberglass-back" href={`${homeHref}#top`}>ГоркиLand <span>/</span> Стеклопластик</a><h1>Фигуры и арт-объекты<br/>из стеклопластика</h1><p>Производим фигуры для аттракционов, ростовые новогодние фигуры и арт-объекты</p><a className="button button-orange" href={`${homeHref}#contacts`}>Обсудить проект <Icon name="arrow"/></a></div></section><section className="fiberglass-benefits"><div className="fiberglass-content-wrap"><div className="fiberglass-section-title"><span>Материал</span><h2>Почему для декоративных элементов выбирают стеклопластик?</h2></div><div className="fiberglass-benefit-list">{benefits.map((item, index) => <article className="fiberglass-benefit" key={item.title}><span className="fiberglass-index">0{index + 1}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}</div></div></section><section className="fiberglass-gallery" aria-label="Примеры изделий из стеклопластика"><div className="fiberglass-content-wrap"><figure><img src={img('fiberglass-production-seats.jpg')} alt="Формованные элементы сидений аттракциона на производстве" loading="lazy"/><figcaption>Формованные элементы аттракциона</figcaption></figure><figure><img src={img('fiberglass-production-figure.jpg')} alt="Фигура космонавта из стеклопластика" loading="lazy"/><figcaption>Фигура космонавта</figcaption></figure></div></section><section className="fiberglass-process"><div className="fiberglass-content-wrap"><div className="fiberglass-section-title"><span>Производственный процесс</span><h2>Как мы создаём магию</h2></div><div className="fiberglass-step-list">{steps.map((step, index) => <article className="fiberglass-step" key={step.title}><span className="fiberglass-index">0{index + 1}</span><div><h3>{step.title}</h3><p>{step.text}</p></div></article>)}</div></div></section><section className="fiberglass-question"><p>Остались вопросы? Пишите!</p><a href="mailto:sales@gorkiland.ru">sales@gorkiland.ru <Icon name="arrow"/></a></section><footer className="site-footer fiberglass-footer"><a href={`${homeHref}#top`} className="footer-logo"><img src={img('gorkiland-logo-white.svg')} alt="ГоркиLand"/></a><span>© ГоркиLand · Инженерно-производственная компания</span><div><a href={`${homeHref}#contacts`}>Контакты</a><a href="tel:+78005059980">8 800 505-99-80</a></div></footer></div>;
}

function Contacts() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [project, setProject] = useState('');
  const submit = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const consent = e.currentTarget.elements.namedItem('consent') as HTMLInputElement | null; if (!name.trim() || phone.replace(/\D/g, '').length < 10) { setError('Укажите имя и корректный номер телефона.'); return; } if (!consent?.checked) { setError('Подтвердите согласие на обработку данных.'); return; } setError(''); setSubmitted(true); };
  return <section className="contacts-section" id="contacts"><div className="section-wrap"><div className="contacts-top"><div><h2>Создадим<br/>впечатление<br/>вместе</h2></div><div className="contact-details"><span>Связаться напрямую</span><a href="tel:+78005059980">8 800 505-99-80</a><a href="mailto:sales@gorkiland.ru">sales@gorkiland.ru</a><address><Icon name="pin"/> Московская область, Истра,<br/>Красная Горка, ул. Заводская, 14</address></div></div><div className="contact-form-wrap"><form className="contact-form" onSubmit={submit} noValidate><label>Ваше имя<input required value={name} onChange={e => setName(e.target.value)} placeholder="Как к вам обращаться" autoComplete="name"/></label><label>Телефон<input required value={phone} onChange={e => setPhone(e.target.value)} placeholder="+7 (___) ___-__-__" inputMode="tel" autoComplete="tel"/></label><label className="form-project">Что планируете?<input value={project} onChange={e => setProject(e.target.value)} placeholder="Аттракцион, парк или расчёт проекта"/></label><label className="consent"><input type="checkbox" name="consent" required/> <span>Нажимая кнопку, вы соглашаетесь на обработку персональных данных для ответа на обращение.</span></label><button className="button button-orange" type="submit">Подготовить заявку <Icon name="arrow"/></button>{error && <p className="form-message error" role="alert">{error}</p>}{submitted && <p className="form-message" role="status">Данные проверены. Форма пока не подключена к отправке; позвоните нам по номеру <a href="tel:+78005059980">8 800 505-99-80</a> или напишите на <a href="mailto:sales@gorkiland.ru">sales@gorkiland.ru</a>.{project && <span className="sr-only"> Описание: {project}</span>}</p>}</form><div className="form-aside"><span className="form-number">01 / 03</span><p>Расскажите о площадке, сроках и задаче. Это поможет быстрее перейти к предметному разговору.</p><svg className="form-motif" viewBox="0 0 260 260" fill="none" aria-hidden="true"><circle cx="130" cy="112" r="91" stroke="#555"/><g stroke="#555" stroke-width="1"><path d="M130 112V21M130 112l45-79M130 112l79-45M130 112h91M130 112l79 45M130 112l45 79M130 112v91M130 112l-45 79M130 112l-79 45M130 112H39M130 112 51 67M130 112 85 33"/><path d="M130 203 89 252M130 203l41 49M89 252h82M89 230h82"/><circle cx="130" cy="21" r="4"/><circle cx="175" cy="33" r="4"/><circle cx="209" cy="67" r="4"/><circle cx="221" cy="112" r="4"/><circle cx="209" cy="157" r="4"/><circle cx="175" cy="191" r="4"/><circle cx="130" cy="203" r="4"/><circle cx="85" cy="191" r="4"/><circle cx="51" cy="157" r="4"/><circle cx="39" cy="112" r="4"/><circle cx="51" cy="67" r="4"/><circle cx="85" cy="33" r="4"/></g><circle cx="130" cy="112" r="7" stroke="#E7441A"/><circle cx="130" cy="112" r="2" fill="#E7441A"/></svg></div></div><footer className="site-footer"><a href="#top" className="footer-logo"><img src={img('gorkiland-logo-white.svg')} alt="ГоркиLand"/></a><span>© ГоркиLand · Инженерно-производственная компания</span><div><a href="https://gorkiland.ru/" target="_blank" rel="noreferrer">Официальный сайт</a><a href="tel:+78005059980">8 800 505-99-80</a></div></footer></div></section>;
}

export default function App() {
  const searchParams = new URLSearchParams(window.location.search);
  const page = searchParams.get('page');
  const usefulPage = page === 'poleznoe';
  const fiberglassPage = page === 'stekloplastik';
  const newsPage = page === 'novosti';
  const companyPage = page === 'about';
  const attractionDetailPage = page === 'attraction';
  const attractionSlug = searchParams.get('ride') ?? '';
  const attractionCategorySlug = page;
  const isAttractionCategoryPage = attractionCategories.some(category => category.slug === attractionCategorySlug);
  useEffect(() => {
    const root = document.getElementById('root');
    if (!root) return;
    const orphanPattern = /(^|[\s([{«])((?:и|а|но|в|к|с|у|о|об|во|со|ко|на|по|из|за|до|от|для|при|без|над|под|или|либо|что))([ \t\r\n]+)(?=[а-яёa-z0-9«„])/giu;
    const normalizeText = (node: Text) => { const original = node.textContent ?? ''; const fixed = original.replace(orphanPattern, '$1$2\u00a0'); if (fixed !== original) node.textContent = fixed; };
    const normalizeTree = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) { normalizeText(node as Text); return; }
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      let textNode: Node | null;
      while ((textNode = walker.nextNode())) normalizeText(textNode as Text);
    };
    normalizeTree(root);
    const observer = new MutationObserver(records => records.forEach(record => {
      if (record.type === 'characterData' && record.target.nodeType === Node.TEXT_NODE) normalizeText(record.target as Text);
      record.addedNodes.forEach(normalizeTree);
    }));
    observer.observe(root, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (usefulPage || fiberglassPage || newsPage || companyPage) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.section-heading, .about-copy, .about-photo, .news-card, .project-list, .partner-tile, .park-copy').forEach(el => gsap.from(el, { y: 34, opacity: 0, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
    });
    return () => ctx.revert();
  }, [usefulPage, fiberglassPage, newsPage, companyPage]);
  if (companyPage) return <><Header page="company"/><main id="main"><CompanyPage/></main></>;
  if (fiberglassPage) return <><Header page="fiberglass"/><main id="main"><FiberglassPage/></main></>;
  if (usefulPage) return <><Header page="useful"/><main id="main"><UsefulPage/></main></>;
  if (newsPage) return <><Header page="news"/><main id="main"><NewsArchivePage/></main></>;
  if (attractionDetailPage) return <><Header/><main id="main"><AttractionDetailPage slug={attractionSlug}/></main></>;
  if (isAttractionCategoryPage && attractionCategorySlug) return <><Header/><main id="main"><AttractionCategoryPage slug={attractionCategorySlug}/></main></>;
  return <><Header/><main id="main"><Hero/><BrandStatement/><About/><Attractions/><News/><Geography/><Production/><Partners/><Parks/><FiberglassPromo/><Contacts/></main></>;
}
