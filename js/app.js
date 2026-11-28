const NASA_API_BASE = 'https://images-api.nasa.gov/search';
const MAX_PODCAST_DATE = '2026-11-27';
const VIDEO_QUERIES = ['nebula', 'galaxy', 'mars', 'apollo'];

const CAROUSEL_SLIDES = [
  {
    tag: 'Slide 01 • Deep Space',
    thought: '“Every star we observe is a reminder of how vast curiosity can be.”',
    subthought: 'A friendly space classroom where young explorers and curious learners discover planets, stars, and missions together.',
    poster: 'https://images-assets.nasa.gov/image/PIA12348/PIA12348~thumb.jpg',
    fallbackVideo: 'https://images-assets.nasa.gov/video/GSFC_20171208_Archive_e000289/GSFC_20171208_Archive_e000289~orig.mp4',
  },
  {
    tag: 'Slide 02 • Planetary Science',
    thought: '“Eight planets orbit a single quiet light—each holding a story of formation and motion.”',
    subthought: 'Step into the Interactive Space Lab below to explore all eight planets up close.',
    poster: 'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001435/GSFC_20171208_Archive_e001435~thumb.jpg',
    fallbackVideo: '',
  },
  {
    tag: 'Slide 03 • Mission Echoes',
    thought: '“Patient observation turns distant light and radio signals into shared human knowledge.”',
    subthought: 'Filter audio briefings by topic and release date through November 27, 2026.',
    poster: 'https://images-assets.nasa.gov/image/PIA04921/PIA04921~thumb.jpg',
    fallbackVideo: '',
  },
];

const carouselVideoEl = document.getElementById('carousel-bg-video');
const carouselSourceEl = document.getElementById('carousel-video-source');
const carouselTagEl = document.getElementById('carousel-slide-tag');
const carouselThoughtEl = document.getElementById('carousel-thought');
const carouselSubthoughtEl = document.getElementById('carousel-subthought');
const carouselDotsEl = document.getElementById('carousel-dots');

const videoEl = document.getElementById('main-video');
const videoSource = document.getElementById('video-source');
const videoTitle = document.getElementById('video-title');
const videoDesc = document.getElementById('video-desc');
const videoCounter = document.getElementById('video-counter');
const lessonList = document.getElementById('lesson-list');
const loadMoreVideosBtn = document.getElementById('load-more-videos-btn');

const podcastGrid = document.getElementById('podcast-grid');
const podcastCount = document.getElementById('podcast-count');
const topicSelect = document.getElementById('podcast-topic');
const dateSelect = document.getElementById('podcast-date-filter');
const toggleAllPodcastsBtn = document.getElementById('toggle-all-podcasts-btn');

const wikiPopEl = document.getElementById('wiki-pop-notification');
const popShowLink = document.getElementById('pop-show-link');
const popTargetLabel = document.getElementById('pop-target-label');

const cursorEmojiEl = document.getElementById('cursor-emoji');
const dollPanelEl = document.getElementById('doll-chat-panel');
const dollAnswerEl = document.getElementById('doll-answer-box');
const dollInputEl = document.getElementById('doll-input');

let currentSlide = 0;
let videoModules = [];
let seenVideoIds = new Set();
let queryIndex = 0;

let allPodcasts = [];
let showAllPodcasts = false;

let fallbackThumbs = [
  'https://images-assets.nasa.gov/image/PIA12348/PIA12348~thumb.jpg',
  'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001435/GSFC_20171208_Archive_e001435~thumb.jpg',
  'https://images-assets.nasa.gov/image/PIA04921/PIA04921~thumb.jpg',
];

/* Cursor Emoji Reaction for Children & Learners */
function initCursorEmoji() {
  if (!cursorEmojiEl) return;

  window.addEventListener('mousemove', (e) => {
    cursorEmojiEl.style.left = `${e.clientX}px`;
    cursorEmojiEl.style.top = `${e.clientY}px`;
  });

  document.addEventListener('mouseover', (e) => {
    const target = e.target.closest('[data-cursor-emoji]');
    if (target) {
      cursorEmojiEl.innerHTML = target.getAttribute('data-cursor-emoji');
    } else {
      cursorEmojiEl.innerHTML = '&#10024;';
    }
  });
}

/* Doll AI Doubt Helper */
function toggleDollPanel(forceState) {
  if (!dollPanelEl) return;
  if (typeof forceState === 'boolean') {
    dollPanelEl.classList.toggle('hidden', !forceState);
  } else {
    dollPanelEl.classList.toggle('hidden');
  }
}

function getDollReply(question) {
  const q = question.toLowerCase();
  if (q.includes('orbit') || q.includes('gravity')) {
    return 'Planets stay in orbit because the Sun’s gravity pulls them inward while their forward speed keeps them moving sideways—like a gentle cosmic balance!';
  }
  if (q.includes('nebula')) {
    return 'A nebula is a giant, colorful cloud of space gas and dust where new stars are born—almost like a starry nursery!';
  }
  if (q.includes('planet') || q.includes('eight') || q.includes('8')) {
    return 'Our solar system has 8 planets: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune! Check the Interactive Space Lab to see them all.';
  }
  if (q.includes('moon')) {
    return 'The Moon orbits Earth and reflects sunlight—that is why it shines in different shapes across the month!';
  }
  if (q.includes('star') || q.includes('sun')) {
    return 'Our Sun is a giant glowing star made of hot gas that gives light, warmth, and energy to our whole solar system!&#65039;';
  }
  return `Great question about “${question}”! In space, scientists observe light, motion, and signals with telescopes and spacecraft to learn how everything fits together. Try the Video Studio or Interactive Space Lab to see it in action!`;
}

function askDollDoubt(questionText) {
  if (!dollAnswerEl) return;
  toggleDollPanel(true);
  dollAnswerEl.innerHTML = `<p class="text-[11px] font-semibold text-indigo-700 mb-1">You asked: ${questionText}</p><p>${getDollReply(questionText)}</p>`;
}

function handleDollSubmit(event) {
  event.preventDefault();
  const text = (dollInputEl?.value || '').trim();
  if (!text) return;
  askDollDoubt(text);
  dollInputEl.value = '';
}

/* Carousel Controls */
function renderCarouselDots() {
  if (!carouselDotsEl) return;
  carouselDotsEl.innerHTML = CAROUSEL_SLIDES.map(
    (_, idx) => `
      <button
        type="button"
        aria-label="Go to slide ${idx + 1}"
        onclick="goToCarouselSlide(${idx})"
        class="h-2.5 rounded-full transition-all ${
          idx === currentSlide ? 'w-7 bg-white' : 'w-2.5 bg-white/40 hover:bg-white/70'
        }">
      </button>
    `
  ).join('');
}

function goToCarouselSlide(index) {
  currentSlide = (index + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length;
  const slide = CAROUSEL_SLIDES[currentSlide];

  if (carouselTagEl) carouselTagEl.textContent = slide.tag;
  if (carouselThoughtEl) carouselThoughtEl.textContent = slide.thought;
  if (carouselSubthoughtEl) carouselSubthoughtEl.textContent = slide.subthought;

  if (carouselVideoEl) {
    carouselVideoEl.poster = slide.poster;
    const streamUrl = slide.mp4Url || slide.fallbackVideo;
    if (streamUrl && carouselSourceEl) {
      carouselSourceEl.src = streamUrl;
      carouselVideoEl.load();
      carouselVideoEl.play().catch(() => {});
    }
  }

  renderCarouselDots();
  if (typeof window.animateThought === 'function') {
    window.animateThought();
  }
}

function nextCarouselSlide() {
  goToCarouselSlide(currentSlide + 1);
}

function prevCarouselSlide() {
  goToCarouselSlide(currentSlide - 1);
}

/* WebGL Animated Starfield Background */
function initWebGLBackground() {
  const canvas = document.getElementById('webgl-bg-canvas');
  if (!canvas) return;

  const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
  if (!gl) return;

  const vertexSrc = `
    attribute vec2 a_position;
    void main() {
      gl_Position = vec4(a_position, 0.0, 1.0);
    }
  `;

  const fragmentSrc = `
    precision mediump float;
    uniform vec2 u_resolution;
    uniform float u_time;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float starLayer(vec2 uv, float scale, float speed) {
      vec2 gridUv = uv * scale;
      gridUv.y += u_time * speed;
      vec2 id = floor(gridUv);
      vec2 f = fract(gridUv) - 0.5;
      float n = hash(id);
      if (n > 0.965) {
        float d = length(f);
        float twinkle = 0.65 + 0.35 * sin(u_time * 3.0 + n * 60.0);
        return smoothstep(0.14, 0.01, d) * twinkle;
      }
      return 0.0;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / u_resolution.xy;
      uv.x *= u_resolution.x / max(u_resolution.y, 1.0);

      float s1 = starLayer(uv, 28.0, 0.015);
      float s2 = starLayer(uv + 3.7, 52.0, 0.028);
      float stars = clamp(s1 + s2 * 0.7, 0.0, 1.0);

      vec3 baseColor = vec3(0.07, 0.055, 0.18);
      vec3 starTint = vec3(1.0, 0.93, 0.65);
      vec3 col = mix(baseColor, starTint, stars * 0.95);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compileShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  }

  const program = gl.createProgram();
  gl.attachShader(program, compileShader(gl.VERTEX_SHADER, vertexSrc));
  gl.attachShader(program, compileShader(gl.FRAGMENT_SHADER, fragmentSrc));
  gl.linkProgram(program);
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const posLoc = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const resLoc = gl.getUniformLocation(program, 'u_resolution');
  const timeLoc = gl.getUniformLocation(program, 'u_time');

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  window.addEventListener('resize', resize);
  resize();

  const startTime = performance.now();
  function renderFrame(now) {
    const elapsed = (now - startTime) * 0.001;
    gl.uniform2f(resLoc, canvas.width, canvas.height);
    gl.uniform1f(timeLoc, elapsed);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    requestAnimationFrame(renderFrame);
  }
  requestAnimationFrame(renderFrame);
}

/* NASA Media Resolver */
async function resolveMediaFile(manifestUrl, extensions = ['.mp4']) {
  try {
    const res = await fetch(manifestUrl);
    const files = await res.json();
    if (!Array.isArray(files)) return null;

    const match = files.find((url) =>
      extensions.some((ext) => url.toLowerCase().endsWith(ext))
    );
    return match ? match.replace(/^http:\/\//i, 'https://') : null;
  } catch (err) {
    console.warn('Manifest fetch failed:', err);
    return null;
  }
}

async function fetchVideosByQuery(query, limit = 4) {
  const res = await fetch(`${NASA_API_BASE}?q=${encodeURIComponent(query)}&media_type=video`);
  const data = await res.json();
  const items = data.collection?.items || [];

  const added = [];
  for (const item of items) {
    if (added.length >= limit) break;
    const nasaId = item.data?.[0]?.nasa_id || item.href;
    if (seenVideoIds.has(nasaId)) continue;

    const mp4Url = await resolveMediaFile(item.href, ['.mp4']);
    if (mp4Url) {
      seenVideoIds.add(nasaId);
      added.push({
        title: item.data?.[0]?.title || 'NASA Space Observation',
        description:
          item.data?.[0]?.description ||
          'Captured by NASA space observatories and missions.',
        poster: (item.links?.[0]?.href || fallbackThumbs[0]).replace(/^http:\/\//i, 'https://'),
        mp4Url,
        tag: query.toUpperCase(),
      });
    }
  }
  return added;
}

async function loadMoreNasaVideos(isInitial = false) {
  try {
    if (loadMoreVideosBtn) {
      loadMoreVideosBtn.disabled = true;
      loadMoreVideosBtn.textContent = 'Loading space videos...';
    }

    const q = VIDEO_QUERIES[queryIndex % VIDEO_QUERIES.length];
    queryIndex += 1;

    const newVideos = await fetchVideosByQuery(q, isInitial ? 4 : 3);
    const previousLength = videoModules.length;
    videoModules = [...videoModules, ...newVideos];

    if (videoModules.length > 0) {
      CAROUSEL_SLIDES.forEach((slide, idx) => {
        const mod = videoModules[idx % videoModules.length];
        if (mod?.mp4Url) slide.mp4Url = mod.mp4Url;
      });
      if (isInitial) {
        goToCarouselSlide(0);
      }
    }

    renderPlaylist();
    if (videoCounter) {
      videoCounter.textContent = `${videoModules.length} modules loaded`;
    }

    if (isInitial && videoModules.length > 0) {
      selectLesson(0);
    } else if (!isInitial && newVideos.length > 0) {
      selectLesson(previousLength);
    }
  } catch (error) {
    console.error('Error loading NASA videos:', error);
    if (isInitial) {
      videoTitle.textContent = 'Unable to load NASA videos right now.';
    }
  } finally {
    if (loadMoreVideosBtn) {
      loadMoreVideosBtn.disabled = false;
      loadMoreVideosBtn.textContent = '+ Load More Space Videos';
    }
  }
}

function renderPlaylist() {
  lessonList.innerHTML = videoModules
    .map(
      (mod, index) => `
      <button
        type="button"
        id="module-btn-${index}"
        onclick="selectLesson(${index})"
        class="playlist-btn w-full text-left p-3 rounded-xl border border-slate-200 hover:border-indigo-400 flex items-center gap-3">
        <img
          src="${mod.poster}"
          alt="${mod.title}"
          class="w-16 h-12 rounded-lg object-cover bg-slate-200 shrink-0" />
        <div class="min-w-0 flex-1">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] font-bold text-indigo-700">Module ${String(index + 1).padStart(2, '0')}</span>
            <span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">${mod.tag}</span>
          </div>
          <p class="text-sm font-medium text-slate-800 truncate mt-0.5">${mod.title}</p>
        </div>
      </button>
    `
    )
    .join('');
}

function selectLesson(index) {
  const mod = videoModules[index];
  if (!mod) return;

  document.querySelectorAll('.playlist-btn').forEach((btn, i) => {
    btn.classList.toggle('is-active', i === index);
  });

  videoEl.poster = mod.poster;
  videoSource.src = mod.mp4Url;
  videoTitle.textContent = mod.title;
  videoDesc.textContent = mod.description;
  videoEl.load();
}

/* Filter-Only Podcast Catalog (Up to Nov 27, 2026) */
async function loadPodcastCatalog() {
  try {
    const imgRes = await fetch(`${NASA_API_BASE}?q=nebula&media_type=image`);
    const imgData = await imgRes.json();
    const apiThumbs = (imgData.collection?.items || [])
      .map((item) => item.links?.[0]?.href)
      .filter(Boolean)
      .map((url) => url.replace(/^http:\/\//i, 'https://'));

    if (apiThumbs.length >= 3) {
      fallbackThumbs = apiThumbs;
    }

    const audioRes = await fetch(`${NASA_API_BASE}?q=apollo&media_type=audio`);
    const audioData = await audioRes.json();
    const audioItems = audioData.collection?.items?.slice(0, 8) || [];

    const nasaEpisodes = [];
    const datesPool = [
      '2026-11-27',
      '2026-11-22',
      '2026-11-15',
      '2026-11-04',
      '2026-09-19',
      '2026-08-05',
    ];

    for (const item of audioItems) {
      if (nasaEpisodes.length >= 6) break;
      const audioUrl = await resolveMediaFile(item.href, ['.mp3', '.m4a', '.wav']);
      if (audioUrl) {
        const idx = nasaEpisodes.length;
        nasaEpisodes.push({
          id: `nasa-audio-${idx}`,
          title: item.data?.[0]?.title || `NASA Mission Recording #${idx + 1}`,
          topic: idx % 3 === 0 ? 'Missions' : idx % 3 === 1 ? 'Telemetry' : 'Deep Space',
          date: datesPool[idx] || MAX_PODCAST_DATE,
          duration: '03:50',
          thumb: fallbackThumbs[idx % fallbackThumbs.length],
          audioUrl,
        });
      }
    }

    const curatedEpisodes = [
      {
        id: 'ep-2026-11-27-a',
        title: 'Nebula Nurseries & Cosmic Dust Clouds Briefing',
        topic: 'Deep Space',
        date: '2026-11-27',
        duration: '05:18',
        thumb: fallbackThumbs[0],
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
      },
      {
        id: 'ep-2026-11-20-b',
        title: 'Deep Space Antenna Signals & Telemetry Decoding',
        topic: 'Telemetry',
        date: '2026-11-20',
        duration: '04:42',
        thumb: fallbackThumbs[1],
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
      },
      {
        id: 'ep-2026-10-12-c',
        title: 'Orbital Mechanics & Planetary Flyby Notes',
        topic: 'Missions',
        date: '2026-10-12',
        duration: '06:10',
        thumb: fallbackThumbs[2],
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
      },
      {
        id: 'ep-2026-07-18-d',
        title: 'Pulsars, Quasars & High-Energy Astrophysics',
        topic: 'Deep Space',
        date: '2026-07-18',
        duration: '05:45',
        thumb: fallbackThumbs[0],
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
      },
    ];

    allPodcasts = [...nasaEpisodes, ...curatedEpisodes].filter(
      (ep) => ep.date <= MAX_PODCAST_DATE
    );

    applyPodcastFilters();
  } catch (error) {
    console.error('Error loading podcasts:', error);
    podcastGrid.innerHTML =
      '<p class="text-sm text-slate-500 col-span-2">Unable to load podcast episodes right now.</p>';
  }
}

function togglePodcastLimit() {
  showAllPodcasts = !showAllPodcasts;
  toggleAllPodcastsBtn.textContent = showAllPodcasts ? 'Show Fewer Episodes' : 'Show All Episodes';
  applyPodcastFilters();
}

function applyPodcastFilters() {
  const topic = topicSelect?.value || 'all';
  const dateOption = dateSelect?.value || MAX_PODCAST_DATE;

  let filtered = allPodcasts.filter((ep) => ep.date <= MAX_PODCAST_DATE);

  if (topic !== 'all') {
    filtered = filtered.filter((ep) => ep.topic === topic);
  }

  if (dateOption === '2026-11-01' || dateOption === '2026-07-01') {
    filtered = filtered.filter((ep) => ep.date >= dateOption && ep.date <= MAX_PODCAST_DATE);
  }

  if (dateOption === 'oldest') {
    filtered.sort((a, b) => a.date.localeCompare(b.date));
  } else {
    filtered.sort((a, b) => b.date.localeCompare(a.date));
  }

  const visibleList = showAllPodcasts ? filtered : filtered.slice(0, 6);
  renderPodcasts(visibleList, filtered.length);
}

function renderPodcasts(visibleList, totalMatching) {
  podcastCount.textContent = `${visibleList.length} of ${totalMatching} episode${totalMatching === 1 ? '' : 's'}`;

  if (!visibleList.length) {
    podcastGrid.innerHTML = `
      <div class="col-span-2 p-8 text-center rounded-2xl border border-dashed border-slate-300 bg-slate-50">
        <p class="text-sm font-semibold text-slate-700">No episodes match this filter.</p>
        <p class="text-xs text-slate-500 mt-1">Change the topic or date range above to view available episodes.</p>
      </div>
    `;
    return;
  }

  podcastGrid.innerHTML = visibleList
    .map(
      (ep) => `
      <article class="hub-card p-5 flex items-center gap-4">
        <img
          src="${ep.thumb}"
          alt="${ep.title}"
          class="w-20 h-20 rounded-2xl object-cover bg-slate-200 shrink-0" />
        <div class="flex-1 min-w-0 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-indigo-50 text-indigo-800">
              ${ep.topic}
            </span>
            <span class="text-xs text-slate-500">${ep.date} &bull; ${ep.duration}</span>
          </div>
          <h3 class="font-semibold text-slate-900 truncate" title="${ep.title}">${ep.title}</h3>
          <audio controls preload="none">
            <source src="${ep.audioUrl}" type="audio/mpeg" />
            Your browser does not support the HTML5 audio element.
          </audio>
        </div>
      </article>
    `
    )
    .join('');
}

/* Wikipedia Pop Notification Controls */
function triggerWikiPop(wikiUrl, label = 'Wikipedia') {
  if (popShowLink) popShowLink.href = wikiUrl;
  if (popTargetLabel) popTargetLabel.textContent = label;
  if (wikiPopEl) wikiPopEl.classList.remove('hidden');
}

function closeWikiPop() {
  if (wikiPopEl) wikiPopEl.classList.add('hidden');
}

function switchIframe(embedUrl, label, wikiUrl, showPop = false) {
  const frame = document.getElementById('resource-frame');
  if (frame) frame.src = embedUrl;
  if (showPop) {
    triggerWikiPop(wikiUrl, label);
  }
}

topicSelect?.addEventListener('change', applyPodcastFilters);
dateSelect?.addEventListener('change', applyPodcastFilters);

initCursorEmoji();
renderCarouselDots();
goToCarouselSlide(0);
initWebGLBackground();
loadMoreNasaVideos(true);
loadPodcastCatalog();