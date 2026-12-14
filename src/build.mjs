import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { author, email, portrait, profilePages } from './pages.mjs';

const root = new URL('../', import.meta.url);
const output = new URL('dist/', root);
const read = (path) => readFile(new URL(path, root), 'utf8');
const template = await read('index.html');
const order = JSON.parse(await read('content/story-order.json'));
const files = await readdir(new URL('content/stories/', root));
if (new Set(order).size !== order.length ||
    files.filter((file) => file.endsWith('.json')).length !== order.length) {
  throw new Error('List each story in content/story-order.json exactly once.');
}
const stories = await Promise.all(order.map(async (id) => {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error(`Invalid story ID: ${id}`);
  const story = JSON.parse(await read(`content/stories/${id}.json`));
  if (story.id !== id) throw new Error(`Story ID must match its filename: ${id}`);
  return story;
}));

const navigation = [
  ['featured', 'Featured'], ['works', 'All Works'],
  ['about', 'About'], ['contact', 'Contact']
];
const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const escape = (value) => String(value).replace(/[&<>"]/g, (char) => entities[char]);
const external = 'target="_blank" rel="noopener noreferrer"';
const asset = (path, base) => /^(?:https?:|data:|\/)/i.test(path) ? path : base + path;
const destination = (story, base) => story.url
  ? `href="${escape(story.url)}" ${external}`
  : `href="${base}stories/${story.id}/"`;

function image({ path, alt, shape, base = './', eager = false }) {
  if (!path) {
    const label = shape === 'portrait' ? 'Your photo' : 'Lead image';
    return `<div class="media ${shape} placeholder">${label}</div>`;
  }
  return `<img class="media ${shape}" src="${escape(asset(path, base))}"
    alt="${escape(alt)}" ${eager ? '' : 'loading="lazy"'} decoding="async">`;
}

const photo = (base) => image({ path: portrait, alt: `Photo of ${author}`, shape: 'portrait', base, eager: true });
const storyImage = (story, base, eager) => image({
  path: story.img, alt: story.alt || story.t, shape: 'story-image', base, eager
});
const date = (value) => {
  const iso = new Date(`${value} UTC`).toISOString().slice(0, 10);
  return `<time datetime="${iso}">${escape(value)}</time>`;
};
const metadata = (story) => `<p class="by">${date(story.date)}${story.mins
  ? ` <span class="read-time">${escape(story.mins)} min read</span>` : ''}</p>`;
const publicationLogos = new Map([
  ['CAPITAL CURRENT', 'capital current logo.jpg'],
  ['CKCU 93.1 FM', 'ckcu logo.jpg'],
  ['OTTAWA CITIZEN', 'ottawa citizen logo.jpg'],
  ['THE CHARLATAN', 'the charlatan logo.jpg'],
  ['TORONTOTODAY', 'toronto today logo.jpg']
]);

function outlet(story, base) {
  if (!story.pub) return '';
  const filename = publicationLogos.get(story.pub);
  const logo = story.logo || (filename && `assets/logos/${filename}`);
  return `<p class="outlet">${logo ? `<img src="${escape(asset(logo, base))}" width="20" height="20" alt="">` : ''}${escape(story.pub)}</p>`;
}

function card(story, base, { lead = false, showImage = false, level = 3 } = {}) {
  const photo = showImage && (lead || story.img) ? storyImage(story, base, lead) : '';
  return `<article class="story">
    <a class="story-link" ${destination(story, base)}>
      ${lead ? '' : photo}
      ${outlet(story, base)}
      ${lead ? photo : ''}
      <h${level} class="headline">${escape(story.t)}</h${level}>
      <p class="summary">${escape(story.d)}</p>
      ${metadata(story)}
    </a>
  </article>`;
}

function frontPage(list, base, title) {
  const [lead, ...others] = list;
  const intro = title ? `<h1 class="page-title">${escape(title)}</h1>` : `<section class="intro">
    ${photo(base)}
    <div>
      <p class="intro-lead">Micki Lam is a journalist and writer based in Ontario, Canada.</p>
      <p>She has reported in the Toronto and Ottawa regions. She is interested in stories of entrepreneurship, community and social justice, and cultural and demographic trends.</p>
      <div class="text-links"><a href="${base}about/">More about me</a><a href="mailto:${email}">Email</a></div>
    </div>
  </section>`;
  if (!lead) return intro + '<p>No articles in this section yet.</p>';
  const secondary = others.slice(0, 2);
  const more = others.slice(2);
  return `${intro}
    <section class="lead" aria-label="Top stories">
      ${card(lead, base, { lead: true, showImage: true, level: 2 })}
      ${secondary.length ? `<div class="side">${secondary.map((story) => card(story, base, { level: 2 })).join('')}</div>` : ''}
    </section>
    ${more.length ? `<section aria-labelledby="more-reporting">
      <h2 class="section-title" id="more-reporting">More reporting</h2>
      <div class="grid">${more.map((story) => card(story, base, { showImage: true })).join('')}</div>
    </section>` : ''}`;
}

function archive(base) {
  const newestFirst = stories.toSorted((a, b) => Date.parse(`${b.date} UTC`) - Date.parse(`${a.date} UTC`));
  return `<h1 class="page-title">All Works</h1>${newestFirst.map((story) => `<article>
    <a class="row" ${destination(story, base)}>
      <span class="by">${date(story.date)}</span>
      <div><h2 class="headline">${escape(story.t)}</h2><p class="summary">${escape(story.d)}</p></div>
      ${outlet(story, base)}
    </a>
  </article>`).join('')}`;
}

const rich = (text) => escape(text).replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
  `<a href="$2" ${external}>$1</a>`);

function paragraph(text, base) {
  if (text.startsWith('Q:')) return `<blockquote>${rich(text.slice(2))}</blockquote>`;
  if (text.startsWith('H:')) return `<h2>${escape(text.slice(2))}</h2>`;
  const media = /^(IMG|AUDIO):([^|]+)(?:\|(.*))?$/.exec(text);
  if (!media) return `<p>${rich(text)}</p>`;
  const [, kind, path, caption = ''] = media;
  const source = escape(asset(path, base));
  const element = kind === 'IMG'
    ? `<img src="${source}" alt="${escape(caption)}" loading="lazy" decoding="async">`
    : `<audio controls preload="none" src="${source}"></audio>`;
  return `<figure>${element}${caption ? `<figcaption>${escape(caption)}</figcaption>` : ''}</figure>`;
}

function article(story, base) {
  const body = story.p.every((line) => line === 'Sample article. Replace with your own reporting.')
    ? `<p><a ${destination(story, base)}>Read at ${escape(story.pub)}</a></p>`
    : story.p.map((line) => paragraph(line, base)).join('');
  return `<article class="article">
    <a class="back" href="${base}">All stories</a>
    <header>
      ${outlet(story, base)}
      <h1 class="page-title">${escape(story.t)}</h1>
      <p class="summary">${escape(story.d)}</p>
      ${metadata(story)}
    </header>
    <figure>${storyImage(story, base, true)}${story.cap ? `<figcaption>${escape(story.cap)}</figcaption>` : ''}</figure>
    <div class="article-body">${body}</div>
  </article>`;
}

const now = new Date();
const dateOptions = { timeZone: 'America/Toronto', year: 'numeric' };
const year = new Intl.DateTimeFormat('en-CA', dateOptions).format(now);
const editionISO = new Intl.DateTimeFormat('sv-SE', {
  ...dateOptions, month: '2-digit', day: '2-digit'
}).format(now);
const editionDate = new Intl.DateTimeFormat('en-CA', {
  ...dateOptions, weekday: 'long', month: 'long', day: 'numeric'
}).format(now);

async function page(path, title, content, description, active = path) {
  const base = '../'.repeat(path.split('/').filter(Boolean).length) || './';
  const nav = navigation.map(([id, label]) => `<a href="${base}${id}/"${id === active
    ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  const tokens = {
    title: escape(`${title} | ${author}`), description: escape(description), base,
    author: escape(author), date: editionDate, editionISO, year, nav, content
  };
  const folder = new URL(path ? `${path}/` : './', output);
  await mkdir(folder, { recursive: true });
  await writeFile(new URL('index.html', folder), template.replace(/\{\{(\w+)\}\}/g, (_, key) => tokens[key]));
}

// Rebuild only the generated directory so removed stories leave no stale pages.
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(new URL('assets/', root), new URL('assets/', output), { recursive: true });
await cp(new URL('src/portrait.jpg', root), new URL(portrait, output));
await cp(new URL('src/Logos/', root), new URL('assets/logos/', output), { recursive: true });
const storyImagePrefix = 'assets/story-images/';
const storyImages = new Set(stories.flatMap((story) => [
  story.img,
  ...story.p.filter((line) => line.startsWith('IMG:')).map((line) => line.slice(4).split('|')[0])
]).filter((path) => path?.startsWith(storyImagePrefix)));
await Promise.all([...storyImages].map((path) => cp(
  new URL(`src/Story Images/${path.slice(storyImagePrefix.length)}`, root),
  new URL(path, output)
)));
const profile = profilePages();
const featured = stories.filter((story) => story.pub);
await Promise.all([
  page('', 'Journalism Portfolio', frontPage(stories, './'), `Reporting and selected work by ${author}.`),
  page('featured', 'Featured', frontPage(featured, '../', 'Featured'), `Featured reporting by ${author}.`),
  page('works', 'All Works', archive('../'), `The complete reporting archive of ${author}.`),
  page('about', 'About', profile.about, `About ${author}.`),
  page('contact', 'Contact', profile.contact, `Contact ${author} about reporting and assignments.`),
  ...stories.filter((story) => !story.url).map((story) => page(
    `stories/${story.id}`, story.t, article(story, '../../'), story.d, ''
  ))
]);

await writeFile(new URL('assets/legacy.js', output), `const oldRoutes = ${JSON.stringify(
  Object.fromEntries([...navigation.map(([id]) => [id, `${id}/`]),
    ...stories.filter(({ url }) => !url).map(({ id }) => [id, `stories/${id}/`])])
)};
function openOldRoute() {
  const hash = location.hash.slice(1);
  if (Object.hasOwn(oldRoutes, hash)) location.replace(oldRoutes[hash]);
}
openOldRoute();
window.addEventListener('hashchange', openOldRoute);
`);
const home = new URL('index.html', output);
await writeFile(home, (await readFile(home, 'utf8')).replace('</head>',
  '  <script src="./assets/legacy.js" defer></script>\n</head>'));
console.log(`Built ${stories.length + 5} static pages in dist/.`);


