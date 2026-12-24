const fs = require('node:fs/promises');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const LOGIN = 'rudrachauhn007';
const DISPLAY_NAME = 'Rudra Chauhan';
const ROLES = 'Competitive Programmer, AI/ML Enthusiast & Full-Stack Engineer.';
const PITCH =
  'Turning ideas into intelligent solutions and making something great through Computer Vision, RAG pipelines, Deep Learning, and scalable web applications.';
const HEADLINE = `${ROLES} ${PITCH}`; // full text: image alt text and the line under the hero
// The hero image only has room for two short lines, so it gets a shorter version.
const HERO_LINE = ROLES;
const SELECTED_REPOS = ['RAG-PIPELINE-ADITYA-BIRLA', 'body_tracking', 'MY_PORTFOLIO'];
// Shown when a repo has no description on GitHub.
const DESCRIPTION_FALLBACKS = {
  'RAG-PIPELINE-ADITYA-BIRLA': 'Multimodal domain-specific AI research assistant: RAG pipeline with hybrid retrieval over research papers.',
  body_tracking: 'Real-time browser body angle tracker using MediaPipe Pose Landmarker.',
  MY_PORTFOLIO: 'Personal portfolio website.',
};
const RESERVED_PROJECT = 'Team OS';
const RESERVED_DESCRIPTION = 'Role-based operations platform built for an EdTech company; not listed on my public GitHub.';
const EMAIL = 'cr7chauhanrudra@gmail.com';
const LINKEDIN_URL = 'https://www.linkedin.com/in/rudra-chauhan-cr7/'; // TODO: paste your LinkedIn URL, e.g. https://linkedin.com/in/your-handle
const PORTFOLIO_URL = ''; // TODO: paste your portfolio URL (leave empty to hide the badge)
const CODEFORCES_HANDLE = 'rudrachauhan007';
const LEETCODE_USERNAME = 'rudrachauhan007';
// Codeforces has no streak counter, so days are counted in this UTC offset (IST = +5:30).
const STREAK_UTC_OFFSET_MINUTES = 330;
const API = 'https://api.github.com';

// Tech stack card. Edit freely; chips wrap onto new lines by themselves.
const TECH_STACK = [
  { label: 'Languages', items: ['C++', 'C', 'Python', 'Java', 'SQL', 'JavaScript', 'TypeScript', 'PHP'] },
  { label: 'ML and AI', items: ['PyTorch', 'TensorFlow', 'Keras', 'Scikit-learn', 'Hugging Face Transformers'] },
  { label: 'GenAI and RAG', items: ['RAG', 'ChromaDB', 'BM25', 'BGE embeddings', 'HyDE', 'Ollama'] },
  { label: 'Computer vision', items: ['OpenCV', 'MediaPipe', 'Streamlit', 'WebRTC'] },
  { label: 'Web', items: ['React', 'Node.js', 'Express', 'Tailwind CSS', 'Bootstrap'] },
  { label: 'Databases', items: ['MongoDB', 'PostgreSQL', 'MySQL', 'SQLite'] },
  { label: 'Tools', items: ['Git', 'GitHub', 'Figma', 'Google Drive API'] },
  { label: 'Core CS', items: ['Data Structures & Algorithms', 'OOP', 'Computer Networks', 'DBMS'] },
];

// Certifications and achievements table. Paste each certificate / result URL into `link`;
// a row with an empty link is shown without the link arrow and is not clickable.
const CREDENTIALS = [
  {
    tag: 'GATE',
    title: 'GATE 2026, Computer Science & IT',
    meta: 'Graduate Aptitude Test in Engineering',
    result: 'Top 7% nationwide',
    link: 'https://drive.google.com/file/d/1B1ulXm3xLjg2MFi6chQWMtNXOcnKVNlr/view?usp=drive_link',
  },
  {
    tag: 'ICPC',
    title: 'ICPC Asia West Regionalist, 2025 and 2026',
    meta: 'Amritapuri Regionals 2025: AIR 256 · Mysuru site: rank 35 · Preliminary round best: rank 257',
    result: '2x Regionalist',
    link: 'https://icpc.global/ICPCID/A528TRHWMVOS', // TODO: ICPC link
  },
  {
    tag: 'NPTEL',
    title: 'Deep Learning (IIT Ropar)',
    meta: 'NPTEL, IIT Madras · Jul–Oct 2025',
    result: 'Elite + Silver',
    link: 'https://drive.google.com/file/d/1YAYdRdGmsljpVlu9U597wejpv3j1bshL/view?usp=drive_link', // TODO: certificate link
  },
  {
    tag: 'NPTEL',
    title: 'Introduction to Large Language Models',
    meta: 'NPTEL, IIT Madras · Jan–Apr 2026',
    result: 'Elite',
    link: 'https://drive.google.com/file/d/1qqD9xa1smGimAYt7Fa1KjWTP_K7RmWsa/view?usp=drive_link', // TODO: certificate link
  },
  {
    tag: 'NPTEL',
    title: 'E-Business',
    meta: 'NPTEL, IIT Madras · Jul–Oct 2025',
    result: 'Elite',
    link: 'https://drive.google.com/file/d/1jGgoCnEsMhI6dmggPw1ek7zZe9S30JxA/view?usp=drive_link', // TODO: certificate link
  },
  {
    tag: 'WINNER',
    title: "KnowHow'25",
    meta: '2025',
    result: 'Winner',
    link: 'https://drive.google.com/file/d/12sMOIcT5IRuNQ8oHRZT9WEhF_1PkxCIW/view?usp=drive_link', // TODO: KnowHow'25 link
  },
  {
    tag: 'WINNER',
    title: 'SSIP Ideathon 2023',
    meta: '2023',
    result: 'Winner',
  },
  {
    tag: 'CODECHEF',
    title: 'CodeChef contest',
    meta: 'Global rank 399 out of 22,558 participants',
    result: 'Rank 399',
  },
];

function githubToken() {
  const envToken = process.env.PROFILE_TOKEN || process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (envToken) return envToken.trim();

  const result = spawnSync('gh', ['auth', 'token', '--hostname', 'github.com'], {
    encoding: 'utf8',
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  return result.status === 0 ? result.stdout.trim() : '';
}

const token = githubToken();
const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': `${LOGIN}-profile-readme-generator`,
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

async function requestJson(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { ...headers, ...options.headers } });
  const body = await response.text();
  const data = body ? JSON.parse(body) : null;
  if (!response.ok) {
    const detail = data?.message || response.statusText;
    throw new Error(`GitHub API request failed (${response.status}): ${detail}`);
  }
  return data;
}

async function graphql(query, variables) {
  const response = await requestJson(`${API}/graphql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  if (response.errors?.length) {
    throw new Error(`GitHub GraphQL request failed: ${response.errors.map((error) => error.message).join('; ')}`);
  }
  return response.data;
}

async function publicRepositories() {
  const repos = [];
  for (let page = 1; ; page++) {
    const batch = await requestJson(
      `${API}/users/${LOGIN}/repos?per_page=100&type=owner&sort=updated&page=${page}`
    );
    repos.push(...batch.filter((repo) => !repo.fork));
    if (batch.length < 100) break;
  }

  return Promise.all(
    repos.map(async (repo) => ({
      name: repo.name,
      description: repo.description,
      url: repo.html_url,
      language: repo.language,
      stars: repo.stargazers_count,
      languages: await requestJson(`${API}/repos/${repo.full_name}/languages`),
    }))
  );
}

function dateOnly(date) {
  return date.toISOString().slice(0, 10);
}

async function activityFromPublicPage(start, end) {
  const [user, html] = await Promise.all([
    requestJson(`${API}/users/${LOGIN}`),
    fetch(`https://github.com/users/${LOGIN}/contributions?from=${dateOnly(start)}&to=${dateOnly(end)}`).then((r) => {
      if (!r.ok) throw new Error(`Contributions page failed (${r.status})`);
      return r.text();
    }),
  ]);
  const dateById = new Map();
  for (const m of html.matchAll(/<td\b[^>]*?data-date="([\d-]+)"[^>]*?id="([^"]+)"/g)) dateById.set(m[2], m[1]);
  const countById = new Map();
  for (const m of html.matchAll(/<tool-tip\b[^>]*?for="([^"]+)"[^>]*>\s*(No|\d[\d,]*) contributions?\b/g)) {
    countById.set(m[1], m[2] === 'No' ? 0 : Number(m[2].replace(/,/g, '')));
  }
  const days = [...dateById.entries()]
    .map(([id, date]) => ({ date, count: countById.get(id) ?? 0 }))
    .filter((day) => day.date >= dateOnly(start) && day.date <= dateOnly(end))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-365);
  if (!days.length) throw new Error('No contribution days found on the public contributions page.');
  return {
    days,
    total: days.reduce((sum, day) => sum + day.count, 0),
    createdAt: user.created_at,
    followers: user.followers,
  };
}

async function activityData() {
  const today = new Date();
  const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const start = new Date(end.getTime() - 364 * 24 * 60 * 60 * 1000);
  if (!token) return activityFromPublicPage(start, end);
  const query = `
    query($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        createdAt
        followers { totalCount }
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar {
            weeks { contributionDays { date contributionCount } }
          }
        }
      }
    }
  `;
  const data = await graphql(query, {
    login: LOGIN,
    from: `${dateOnly(start)}T00:00:00Z`,
    to: `${dateOnly(end)}T23:59:59Z`,
  });
  const user = data?.user;
  if (!user) throw new Error(`GitHub returned no user data for ${LOGIN}.`);

  const days = user.contributionsCollection.contributionCalendar.weeks
    .flatMap((week) => week.contributionDays)
    .filter((day) => day.date >= dateOnly(start) && day.date <= dateOnly(end))
    .slice(-365)
    .map((day) => ({ date: day.date, count: day.contributionCount }));

  return {
    days,
    total: days.reduce((sum, day) => sum + day.count, 0),
    createdAt: user.createdAt,
    followers: user.followers.totalCount,
  };
}

// Third-party requests must never carry the GitHub token, so they do not use requestJson().
async function thirdPartyJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'User-Agent': 'profile-readme-generator', ...options.headers },
  });
  if (!response.ok) throw new Error(`${new URL(url).hostname} request failed (${response.status})`);
  return response.json();
}

async function codeforcesStats() {
  const base = 'https://codeforces.com/api';
  const [info, status] = await Promise.all([
    thirdPartyJson(`${base}/user.info?handles=${CODEFORCES_HANDLE}`),
    thirdPartyJson(`${base}/user.status?handle=${CODEFORCES_HANDLE}`),
  ]);
  if (info.status !== 'OK' || status.status !== 'OK') throw new Error('Codeforces API returned an error.');
  const user = info.result[0];

  const solved = new Set();
  const days = new Set();
  for (const submission of status.result) {
    const shifted = (submission.creationTimeSeconds + STREAK_UTC_OFFSET_MINUTES * 60) * 1000;
    days.add(new Date(shifted).toISOString().slice(0, 10));
    if (submission.verdict === 'OK') solved.add(`${submission.problem.contestId}-${submission.problem.index}`);
  }

  // Longest run of consecutive calendar days with at least one submission.
  const sorted = [...days].sort();
  let best = { length: 0, from: '', to: '' };
  let run = { length: 0, from: '' };
  sorted.forEach((day, i) => {
    const consecutive = i > 0 && Date.parse(day) - Date.parse(sorted[i - 1]) === 86400000;
    run = consecutive ? { length: run.length + 1, from: run.from } : { length: 1, from: day };
    if (run.length > best.length) best = { length: run.length, from: run.from, to: day };
  });

  return {
    handle: user.handle,
    rating: user.rating ?? 0,
    maxRating: user.maxRating ?? 0,
    rank: user.rank || 'unrated',
    solved: solved.size,
    longestStreak: best.length,
    streakFrom: best.from,
    streakTo: best.to,
  };
}

async function leetcodeStats() {
  const response = await thirdPartyJson('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com' },
    body: JSON.stringify({
      query: `query($u: String!) {
        matchedUser(username: $u) {
          username
          submitStats { acSubmissionNum { difficulty count } }
          userCalendar { streak }
        }
        userContestRanking(username: $u) { rating attendedContestsCount topPercentage }
      }`,
      variables: { u: LEETCODE_USERNAME },
    }),
  });
  const user = response.data?.matchedUser;
  if (!user) throw new Error(`LeetCode user ${LEETCODE_USERNAME} not found.`);
  const count = (difficulty) =>
    user.submitStats.acSubmissionNum.find((row) => row.difficulty === difficulty)?.count ?? 0;
  const contest = response.data.userContestRanking;
  return {
    username: user.username,
    solved: count('All'),
    easy: count('Easy'),
    medium: count('Medium'),
    hard: count('Hard'),
    streak: user.userCalendar?.streak ?? null,
    contestRating: contest?.rating ?? null,
    contests: contest?.attendedContestsCount ?? 0,
    topPercent: contest?.topPercentage != null ? Number(contest.topPercentage.toFixed(2)) : null,
  };
}

// Each platform is optional: if one is down, the card shows the other and the run still succeeds.
async function competitiveStats() {
  const [codeforces, leetcode] = await Promise.allSettled([codeforcesStats(), leetcodeStats()]);
  for (const result of [codeforces, leetcode]) {
    if (result.status === 'rejected') console.warn(`Skipped a platform: ${result.reason.message}`);
  }
  const data = {
    codeforces: codeforces.status === 'fulfilled' ? codeforces.value : null,
    leetcode: leetcode.status === 'fulfilled' ? leetcode.value : null,
  };
  return data.codeforces || data.leetcode ? data : null;
}

function languageShares(repos) {
  const bytes = new Map();
  for (const repo of repos) {
    for (const [language, count] of Object.entries(repo.languages)) {
      bytes.set(language, (bytes.get(language) || 0) + count);
    }
  }
  const total = [...bytes.values()].reduce((sum, count) => sum + count, 0);
  return [...bytes.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, bytes: count, share: total ? count / total : 0 }));
}

function selectedRepositories(allRepos) {
  const byName = new Map(allRepos.map((repo) => [repo.name.toLowerCase(), repo]));
  const selected = SELECTED_REPOS.map((name) => {
    const repo = byName.get(name.toLowerCase());
    return repo
      ? { ...repo, description: repo.description || DESCRIPTION_FALLBACKS[repo.name], available: true }
      : { name, description: 'Repository is not publicly available.', language: '', stars: 0, url: '', available: false };
  });
  selected.push({
    name: RESERVED_PROJECT,
    description: RESERVED_DESCRIPTION,
    language: 'React · TypeScript · Node.js',
    stars: 0,
    url: '',
    available: false,
    reserved: true,
  });
  return selected;
}

function htmlEscape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function markdownEscape(value) {
  return String(value).replace(/([\\`*_{}\[\]()#+!|>])/g, '\\$1');
}

function picture(dark, light, alt) {
  return [
    '<p align="center">',
    '<picture>',
    `  <source media="(prefers-color-scheme: dark)" srcset="./assets/${dark}">`,
    `  <img alt="${htmlEscape(alt)}" src="./assets/${light}" width="100%">`,
    '</picture>',
    '</p>',
  ].join('\n');
}

function badgeSvg(label, mark, width, theme) {
  const dark = theme === 'dark';
  const bg = dark ? '#211e1b' : '#fffaf2';
  const edge = dark ? '#443b34' : '#ded1c1';
  const fg = dark ? '#f6efe6' : '#2c2622';
  const accent = dark ? '#d99a91' : '#a96660';
  const iconFg = dark ? '#211e1b' : '#fffaf2';
  const xml = htmlEscape(label);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="28" viewBox="0 0 ${width} 28" role="img" aria-label="${xml}"><rect x=".5" y=".5" width="${width - 1}" height="27" rx="6" fill="${bg}" stroke="${edge}"/><path d="M7 1h22v26H7a6.5 6.5 0 0 1-6.5-6.5v-13A6.5 6.5 0 0 1 7 1Z" fill="${accent}"/><text x="18" y="19" text-anchor="middle" fill="${iconFg}" font-family="ui-monospace, SFMono-Regular, Consolas, monospace" font-size="12" font-weight="800">${mark}</text><text x="38" y="18" fill="${fg}" font-family="ui-monospace, SFMono-Regular, Consolas, monospace" font-size="10" font-weight="700" letter-spacing=".8">${xml}</text></svg>\n`;
}

function badgeLink(label, href, file) {
  return `<a href="${htmlEscape(href)}"><picture><source media="(prefers-color-scheme: dark)" srcset="./assets/${file}-dark.svg"><img alt="${htmlEscape(label)}" height="28" src="./assets/${file}-light.svg"></picture></a>`;
}

function renderOpenTabs(repos) {
  const lines = ['#### Open tabs', ''];
  repos.forEach((repo, index) => {
    const tab = `\`TAB ${String(index + 1).padStart(2, '0')}\``;
    const title = repo.available
      ? `**[${markdownEscape(repo.name)}](${repo.url})**`
      : `**${markdownEscape(repo.name)}**`;
    const description = repo.description || 'Description not set on GitHub.';
    lines.push(`- ${tab} ${title} · ${markdownEscape(description)}<br>`);
    const language = repo.language || (repo.reserved ? 'Language pending' : 'Language not set on GitHub');
    lines.push(`  <sub>${htmlEscape(language)} · ★ ${repo.stars}</sub>`);
  });
  lines.push('');
  return lines.join('\n');
}

function cpAlt(cp) {
  if (!cp) return 'Competitive programming stats for Codeforces and LeetCode.';
  const parts = [];
  if (cp.codeforces) {
    const cf = cp.codeforces;
    parts.push(
      `Codeforces: ${cf.solved} problems solved, rating ${cf.rating} (max ${cf.maxRating}), longest streak ${cf.longestStreak} days`
    );
  }
  if (cp.leetcode) {
    const lc = cp.leetcode;
    parts.push(
      `LeetCode: ${lc.solved} problems solved (${lc.easy} easy, ${lc.medium} medium, ${lc.hard} hard)` +
      (lc.contestRating ? `, contest rating ${Math.round(lc.contestRating)}` : '')
    );
  }
  return `${parts.join('. ')}.`;
}

function renderCompetitive(cp) {
  return [
    '#### Competitive programming',
    '',
    picture('cp-stats-dark.svg', 'cp-stats-light.svg', cpAlt(cp)),
    '',
    `<p align="center"><sub><a href="https://codeforces.com/profile/${CODEFORCES_HANDLE}">Codeforces</a> · <a href="https://leetcode.com/u/${LEETCODE_USERNAME}/">LeetCode</a> · the Codeforces streak counts consecutive days with at least one submission.</sub></p>`,
    '',
  ].join('\n');
}

function certFile(index, theme) {
  return `cert-${String(index + 1).padStart(2, '0')}-${theme}.svg`;
}

function renderCredentials() {
  const rows = CREDENTIALS.map((entry, index) => {
    const image = [
      '<picture>',
      `  <source media="(prefers-color-scheme: dark)" srcset="./assets/${certFile(index, 'dark')}">`,
      `  <img alt="${htmlEscape(`${entry.title}. ${entry.meta}. ${entry.result}.`)}" src="./assets/${certFile(index, 'light')}" width="100%">`,
      '</picture>',
    ].join('');
    return entry.link ? `<a href="${htmlEscape(entry.link)}">${image}</a>` : image;
  });
  return ['#### Certifications and achievements', '', '<p align="center">', rows.join('\n'), '</p>', ''].join('\n');
}

function renderReadme(profile, featured, numbers, cp, showCp) {
  const topEpisode = numbers.episodes[0];
  const starLabel = numbers.stars === 1 ? 'star' : 'stars';
  const episodeText = topEpisode
    ? ` Orange bands mark hyperfocus episodes, the most intense runs of back-to-back busy days. The biggest, HF-1, ran ${topEpisode.length} days and logged ${topEpisode.sum.toLocaleString('en-US')} contributions.`
    : ' No qualifying hyperfocus episode appeared in this 365-day window.';
  const signalAlt =
    `The last 365 days as a seismograph: ${numbers.total.toLocaleString('en-US')} contributions on ${numbers.active.toLocaleString('en-US')} active days` +
    (topEpisode ? `, with the biggest hyperfocus episode lasting ${topEpisode.length} days` : '') +
    `. Longest streak ${numbers.streak} days, ${numbers.stars.toLocaleString('en-US')} ${starLabel}, ${numbers.followers.toLocaleString('en-US')} followers, ${numbers.years} years on GitHub.` +
    (profile.languages.length
      ? ` Languages by bytes: ${profile.languages.slice(0, 5).map((lang) => `${lang.name} ${Math.round(lang.share * 100)}%`).join(', ')}.`
      : ' No language bytes are available yet.');
  const busyDay = numbers.peakDayName
    ? ` (busiest: ${numbers.peakDayName.charAt(0)}${numbers.peakDayName.slice(1).toLowerCase()})`
    : '';

  return [
    picture(
      'adhd-hero-dark.svg',
      'adhd-hero-light.svg',
      `${DISPLAY_NAME}: ${HEADLINE}`
    ),
    '',
    `<p align="center"><i>${htmlEscape(PITCH)}</i></p>`,
    '<p align="center"><b>Computer Engineering student at BVM, Anand, Gujarat, India. Research Intern (Machine Learning) at SAC, ISRO, from December 2026.</b></p>',
    '<p align="center">',
    [
      PORTFOLIO_URL && badgeLink('Portfolio', PORTFOLIO_URL, 'portfolio-badge'),
      LINKEDIN_URL && badgeLink('LinkedIn', LINKEDIN_URL, 'linkedin-badge'),
      badgeLink('Email', `mailto:${EMAIL}`, 'email-badge'),
    ].filter(Boolean).join('\n&nbsp;\n'),
    '</p>',
    '',
    '#### About',
    '',
    'I am a B.Tech student in Computer Engineering at BVM, Anand (CGPA 8.97), and I spend most of my time on competitive programming, machine learning, computer vision and full-stack products. Currently I am a machine learning research intern at the Space Applications Centre, ISRO.',
    '',
    'Earlier internships turned into things people use. At Ural Federal University I built a nuclear waste classifier and the frontend of a Digital Twin. At Invisible Fiction I built a physiotherapy tracker that is now part of their product. At AMUL I built an intern management platform that the IT department adopted.',
    '',
    'Outside projects I do competitive programming. I am a two-time ICPC Asia Regionalist, placed in the top 7% in GATE 2026, and have solved more than 700 problems on Codeforces and LeetCode.',
    '',
    '#### Tech stack',
    '',
    picture('stack-dark.svg', 'stack-light.svg', `Tech stack: ${TECH_STACK.map((g) => `${g.label}: ${g.items.join(', ')}`).join('. ')}.`),
    '',
    '#### Signal',
    '',
    picture('adhd-signal-dark.svg', 'adhd-signal-light.svg', signalAlt),
    '',
    '<details>',
    '<summary><sub>Reading the signal</sub></summary>',
    '',
    `- **Seismograph:** one swing of the pen per day of the last 365. The bigger the swing, the busier the day.${episodeText}`,
    `- **Time, as experienced:** there are two times, now and not now. The bars under the clock are contributions by weekday${busyDay}.`,
    '- **Counters:** longest streak, contributions in the last 12 months, active days, stars, followers, and years on GitHub.',
    '- **Dopamine by source:** language share by bytes across public, non-fork repositories.',
    '- **The opening shot:** autofocus hunts through the noise, then locks on. The out-of-focus lights behind it are the last 12 months, one per month; bigger and brighter means busier.',
    '',
    '<sub>ADHD is not a shortage of attention. Attention goes where interest is, and when it gets there it locks on hard. Artwork adapted from the ADHD template in <a href="https://github.com/Dr-At0mic/README-Templates">README Templates</a> by Dr-At0mic, commit <code>e76aae0</code>; modified for this profile and distributed under GPL-3.0; generator adapted from Krunalparmar252/Krunalparmar252. CSS-only motion respects <code>prefers-reduced-motion</code>.</sub>',
    '',
    '</details>',
    '',
    showCp ? renderCompetitive(cp) : '',
    renderCredentials(),
    renderOpenTabs(featured),
    picture('adhd-end-dark.svg', 'adhd-end-light.svg', "A film slate snaps shut: that's a wrap. Thanks for your attention. I know it's a limited resource."),
    '',
  ].join('\n');
}

// The last successful GitHub fetch is kept in .cache/ (git-ignored). If a later local run hits
// GitHub's anonymous rate limit, it reuses that copy instead of failing. Other errors still fail.
const CACHE_FILE = path.join(__dirname, '.cache', 'github-data.json');

async function githubData() {
  try {
    const [activity, repos] = await Promise.all([activityData(), publicRepositories()]);
    await fs.mkdir(path.dirname(CACHE_FILE), { recursive: true });
    await fs.writeFile(CACHE_FILE, JSON.stringify({ activity, repos }), 'utf8');
    return { activity, repos };
  } catch (error) {
    if (!/rate limit/i.test(error.message)) throw error;
    let cached;
    try {
      cached = JSON.parse(await fs.readFile(CACHE_FILE, 'utf8'));
    } catch {
      throw error;
    }
    console.warn('GitHub rate limit reached; using the cached data from the last successful run.');
    return cached;
  }
}

async function main() {
  const [{ adhdNumbers, heroSvg, signalSvg, slateSvg }, { cpStatsSvg }, { stackSvg, certRowSvg }, github, cp] = await Promise.all([
    import('./src/adhd-art.mjs'),
    import('./src/cp-stats.mjs'),
    import('./src/extras.mjs'),
    githubData(),
    competitiveStats(),
  ]);
  const { activity, repos: allRepos } = github;
  const languages = languageShares(allRepos);
  const totalStars = allRepos.reduce((sum, repo) => sum + repo.stars, 0);
  const profile = {
    login: LOGIN.toLowerCase(),
    name: DISPLAY_NAME,
    headline: HERO_LINE,
    joinedYear: new Date(activity.createdAt).getUTCFullYear(),
    followers: activity.followers,
    totalStars,
    contributions: { days: activity.days, total: activity.total },
    languages,
    repos: allRepos,
  };
  const options = {
    thought: 'what if I add RAG to this?',
    signoff: 'Thanks for your attention.',
    postscript: 'I know it’s a limited resource.',
  };
  const featured = selectedRepositories(allRepos);
  const numbers = adhdNumbers(profile);
  const assets = {
    'adhd-hero-dark.svg': heroSvg(profile, 'dark', options),
    'adhd-hero-light.svg': heroSvg(profile, 'light', options),
    'adhd-signal-dark.svg': signalSvg(profile, 'dark'),
    'adhd-signal-light.svg': signalSvg(profile, 'light'),
    'adhd-end-dark.svg': slateSvg(profile, 'dark', options),
    'adhd-end-light.svg': slateSvg(profile, 'light', options),
    'portfolio-badge-dark.svg': badgeSvg('PORTFOLIO', '>', 126, 'dark'),
    'portfolio-badge-light.svg': badgeSvg('PORTFOLIO', '>', 126, 'light'),
    'linkedin-badge-dark.svg': badgeSvg('LINKEDIN', 'in', 116, 'dark'),
    'linkedin-badge-light.svg': badgeSvg('LINKEDIN', 'in', 116, 'light'),
    'email-badge-dark.svg': badgeSvg('EMAIL', '@', 96, 'dark'),
    'email-badge-light.svg': badgeSvg('EMAIL', '@', 96, 'light'),
  };
  const assetDir = path.join(__dirname, 'assets');
  for (const theme of ['dark', 'light']) {
    assets[`stack-${theme}.svg`] = stackSvg(TECH_STACK, theme);
    CREDENTIALS.forEach((entry, index) => {
      assets[certFile(index, theme)] = certRowSvg(entry, index, theme);
    });
  }
  if (cp) {
    assets['cp-stats-dark.svg'] = cpStatsSvg(cp, 'dark');
    assets['cp-stats-light.svg'] = cpStatsSvg(cp, 'light');
  }
  // If both sites were unreachable, keep showing the card from the last successful run.
  const showCp =
    Boolean(cp) || (await fs.access(path.join(assetDir, 'cp-stats-light.svg')).then(() => true, () => false));
  await fs.mkdir(assetDir, { recursive: true });
  await Promise.all(
    Object.entries(assets).map(([name, svg]) => fs.writeFile(path.join(assetDir, name), svg, 'utf8'))
  );
  await fs.writeFile(
    path.join(__dirname, 'README.md'),
    renderReadme(profile, featured, numbers, cp, showCp),
    'utf8'
  );
  console.log(
    `Updated README.md and ${Object.keys(assets).length} SVGs from GitHub data ` +
    `(${numbers.total} contributions, ${numbers.active} active days, ${numbers.stars} ` +
    `${numbers.stars === 1 ? 'star' : 'stars'}).`
  );
}

main().catch((error) => {
  console.error(`Profile generation failed: ${error.message}`);
  process.exitCode = 1;
});
