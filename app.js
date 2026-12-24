const SUPABASE_URL = 'https://ldodkbdzljfpbnzrpxpu.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_PgqsEOo17xzDQrVpTUPa1Q_LoZg6rhy';
const LINEUP_REFRESH_INTERVAL_MS = 5 * 60 * 1000;
// GitHub Pages also serves this site over plain http:// (a Messenger or
// Instagram link typed without the scheme lands there). A verification
// redirect built from an http:// origin isn't on Supabase's redirect allow
// list, so Supabase silently swapped it for the bare Site URL: the comic
// clicked the email link, landed on the home page with no ?verify=1, and
// their sign-up was never marked verified. Always move to https:// first,
// and always build the redirect as https:// (see buildVerifyRedirectUrl).
const IS_LOCAL_DEV = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
if (window.location.protocol === 'http:' && !IS_LOCAL_DEV) {
  window.location.replace(
    'https://' + window.location.host + window.location.pathname + window.location.search + window.location.hash
  );
}

// The URL a sign-up verification email sends the comic back to. `kind` picks
// which pending sign-up the landing page claims (see verificationKind).
function buildVerifyRedirectUrl(kind) {
  const redirectUrl = new URL(window.location.origin + window.location.pathname);
  if (!IS_LOCAL_DEV) redirectUrl.protocol = 'https:';
  redirectUrl.searchParams.set('verify', '1');
  if (kind === 'halloween') redirectUrl.searchParams.set('kind', 'halloween');
  return redirectUrl.toString();
}
const homeSection = document.getElementById('home-section');
const openMicMapSection = document.getElementById('openmicmap-section');
const openMicMapDayLabel = document.getElementById('openMicMapDayLabel');
const openMicMapDateLabel = document.getElementById('openMicMapDateLabel');
const openMicDayButtons = document.querySelectorAll('.open-mic-day-button');
const openMicTypeButtons = document.querySelectorAll('.open-mic-type-button');
const openMicTypeToggle = document.getElementById('openMicTypeToggle');
const openMicTypeMenu = document.getElementById('openMicTypeMenu');
const openMicTypeLabel = document.getElementById('openMicTypeLabel');
const openMicTypeCount = document.getElementById('openMicTypeCount');
const openMicTypeCountItems = document.querySelectorAll('[data-open-mic-type-count]');
const openMicLocationButton = document.getElementById('openMicLocationButton');
const openMicLocationStatus = document.getElementById('openMicLocationStatus');
const openMicMapStatus = document.getElementById('openMicMapStatus');
const openMicMapList = document.getElementById('openMicMapList');
const openMicTonightTitle = document.getElementById('openMicTonightTitle');
const openMicTonightCount = document.getElementById('openMicTonightCount');
const openMicSearchInput = document.getElementById('openMicSearchInput');
const openMicSearchClear = document.getElementById('openMicSearchClear');
const openMicSearchSuggestions = document.getElementById('openMicSearchSuggestions');
const openMicSearchShareSlot = document.getElementById('openMicSearchShareSlot');
const openMicMapEyebrow = document.getElementById('openMicMapEyebrow');
const openMicTonightEyebrow = document.getElementById('openMicTonightEyebrow');
const openMicTonightNext = document.getElementById('openMicTonightNext');
const openMicTonightLast = document.getElementById('openMicTonightLast');
const openMicTonightList = document.getElementById('openMicTonightList');
const tripIntelModal = document.getElementById('tripIntelModal');
const tripIntelClose = document.getElementById('tripIntelClose');
const tripIntelVenueName = document.getElementById('tripIntelVenueName');
const tripIntelRoute = document.getElementById('tripIntelRoute');
const tripIntelDrive = document.getElementById('tripIntelDrive');
const tripIntelParkingHunt = document.getElementById('tripIntelParkingHunt');
const tripIntelTotal = document.getElementById('tripIntelTotal');
const tripIntelTransit = document.getElementById('tripIntelTransit');
const tripIntelWeather = document.getElementById('tripIntelWeather');
const tripIntelParking = document.getElementById('tripIntelParking');
const tripIntelSignupLocation = document.getElementById('tripIntelSignupLocation');
const tripIntelAppleMaps = document.getElementById('tripIntelAppleMaps');
const tripIntelGoogleMaps = document.getElementById('tripIntelGoogleMaps');
const tripIntelGoogleMapsTransit = document.getElementById('tripIntelGoogleMapsTransit');
const tripIntelAlarm = document.getElementById('tripIntelAlarm');
const tripIntelFeedback = document.getElementById('tripIntelFeedback');
const signupDetailsModal = document.getElementById('signupDetailsModal');
const signupDetailsClose = document.getElementById('signupDetailsClose');
const signupDetailsVenueName = document.getElementById('signupDetailsVenueName');
const signupDetailsText = document.getElementById('signupDetailsText');
const lineupSection = document.getElementById('lineup-section');
const lineupRows = document.getElementById('lineupRows');
const lineupStatus = document.getElementById('lineupStatus');
const addMicSection = document.getElementById('addmic-section');
const reportSection = document.getElementById('report-section');
const adminSection = document.getElementById('admin-section');
const signupCard = document.getElementById('signupCard');
const signupForm = document.getElementById('signupForm');
const emailInput = document.getElementById('email');
const submitButton = document.getElementById('submitButton');
const formMessage = document.getElementById('formMessage');
const signupWindowStatus = document.getElementById('signupWindowStatus');
const signupWindowStatusText = document.getElementById('signupWindowStatusText');
const verificationSentCard = document.getElementById('verificationSentCard');
const successCard = document.getElementById('successCard');
const instagramInfoButton = document.getElementById('instagramInfoButton');
const instagramInfoTooltip = document.getElementById('instagramInfoTooltip');
const verificationSection = document.getElementById('verification-section');
const verificationLoadingCard = document.getElementById('verificationLoadingCard');
const verificationSuccessCard = document.getElementById('verificationSuccessCard');
const verificationErrorCard = document.getElementById('verificationErrorCard');
const verificationErrorMessage = document.getElementById('verificationErrorMessage');
const verificationSuccessDetail = document.getElementById('verificationSuccessDetail');
const halloweenSection = document.getElementById('halloween-section');
const halloweenWindowStatus = document.getElementById('halloweenWindowStatus');
const halloweenWindowStatusText = document.getElementById('halloweenWindowStatusText');
const halloweenSignupCard = document.getElementById('halloweenSignupCard');
const halloweenForm = document.getElementById('halloweenForm');
const halloweenEmailInput = document.getElementById('halloweenEmail');
const halloweenSubmitButton = document.getElementById('halloweenSubmitButton');
const halloweenFormMessage = document.getElementById('halloweenFormMessage');
const halloweenVerificationSentCard = document.getElementById('halloweenVerificationSentCard');
const halloweenSuccessCard = document.getElementById('halloweenSuccessCard');
const verificationTabRequested =
  new URLSearchParams(window.location.search).get('verify') === '1';
// Which form a verification link belongs to. Set on the redirect URL when the
// Halloween form sends its magic link; claim_pending_signup vs
// claim_pending_halloween_signup and the success copy both depend on it.
const verificationKind =
  new URLSearchParams(window.location.search).get('kind') === 'halloween' ? 'halloween' : 'friday';
const SIGNUP_PAGE_URL = 'https://stagetimepnw.tapandlaunch.com/signup';
const signupRequested =
  new URLSearchParams(window.location.search).get('signup') === '1';
// The shared stagetimepnw.com/?signup=1 link now lives on the hosted sign-up page.
if (signupRequested) window.location.replace(SIGNUP_PAGE_URL);
const lineupRequested = false; // the Rickshaw lineup page is retired: ?lineup=1 no longer opens it
const addMicRequested =
  new URLSearchParams(window.location.search).get('addmic') === '1';
const reportRequested =
  new URLSearchParams(window.location.search).get('report') === '1';
const halloweenRequested =
  new URLSearchParams(window.location.search).get('halloween') === '1';
// Unlisted entry point for the review panel.
// Verification takes precedence if both params somehow appear together.
const adminRequested = !verificationTabRequested
  && new URLSearchParams(window.location.search).get('admin') === '1';

let supabaseClient = null;
let verificationInProgress = false;
let verificationHandled = false;
let lineupRefreshTimer = null;
// Requests for Read The Room close Thursday 10:00 PM Seattle time (so the
// host can finalize the lineup and send notifications) and reopen once
// Friday's show wraps at 9:40 PM — the same boundary getSeattleScheduleMode
// uses to switch the nav into lineup mode.
const SIGNUP_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const SIGNUP_CLOSE_MINUTES = 22 * 60; // Thu 10:00 PM
const SIGNUP_REOPEN_MINUTES = 21 * 60 + 40; // Fri 9:40 PM
// Halloween Costume Contest week: Read The Room sign-ups are replaced by the
// Halloween sign-up from Thu Oct 22 10:00 PM (when Oct 23's requests close)
// until the contest night (Fri Oct 30) wraps at 9:40 PM. Seattle is on PDT
// (-07:00) for this whole stretch.
const HALLOWEEN_TAKEOVER_STARTS_AT = new Date('2026-10-22T22:00:00-07:00');
const HALLOWEEN_TAKEOVER_ENDS_AT = new Date('2026-10-30T21:40:00-07:00');

let signupWindowIsOpen = true;
let signupSubmissionInFlight = false;

function enterStandaloneVerificationMode() {
  document.body.classList.add('verification-mode');
  homeSection.hidden = true;
  openMicMapSection.hidden = true;
  lineupSection.hidden = true;
  addMicSection.hidden = true;
  reportSection.hidden = true;
  adminSection.hidden = true;
  halloweenSection.hidden = true;
  verificationSection.hidden = false;
  document.body.classList.remove('addmic-mode');
  document.body.classList.remove('report-mode');
  document.body.classList.remove('admin-mode');
  stopLineupRefreshTimer();
}

if (verificationTabRequested) {
  enterStandaloneVerificationMode();
}

function stopLineupRefreshTimer() {
  if (lineupRefreshTimer === null) return;
  window.clearInterval(lineupRefreshTimer);
  lineupRefreshTimer = null;
}

function startLineupRefreshTimer() {
  if (lineupRefreshTimer !== null || verificationTabRequested || lineupSection.hidden) return;
  lineupRefreshTimer = window.setInterval(() => {
    if (verificationTabRequested || lineupSection.hidden) {
      stopLineupRefreshTimer();
      return;
    }
    // Opened from the "Tonight's Line Up" tab (no ?lineup=1 in the URL): a
    // reload would land back on the open mic list, so refresh the board in
    // place while the Friday window lasts.
    if (!lineupRequested && isLineupWindowActive()) {
      loadLineup();
      return;
    }
    window.location.reload();
  }, LINEUP_REFRESH_INTERVAL_MS);
}

function showHomeView() {
  if (verificationTabRequested) return;
  stopLineupRefreshTimer();
  homeSection.hidden = false;
  openMicMapSection.hidden = true;
  lineupSection.hidden = true;
  addMicSection.hidden = true;
  reportSection.hidden = true;
  adminSection.hidden = true;
  halloweenSection.hidden = true;
  verificationSection.hidden = true;
  document.body.classList.remove('lineup-mode');
  document.body.classList.remove('openmicmap-mode');
  document.body.classList.remove('addmic-mode');
  document.body.classList.remove('report-mode');
  document.body.classList.remove('admin-mode');
}

function showOpenMicMapView() {
  if (verificationTabRequested) return;
  stopLineupRefreshTimer();
  homeSection.hidden = true;
  openMicMapSection.hidden = false;
  document.documentElement.classList.remove('st-alt-view');
  lineupSection.hidden = true;
  addMicSection.hidden = true;
  reportSection.hidden = true;
  adminSection.hidden = true;
  halloweenSection.hidden = true;
  verificationSection.hidden = true;
  document.body.classList.remove('lineup-mode');
  document.body.classList.remove('addmic-mode');
  document.body.classList.remove('report-mode');
  document.body.classList.remove('admin-mode');
  document.body.classList.add('openmicmap-mode');
}

function showAddMicView() {
  if (verificationTabRequested) return;
  stopLineupRefreshTimer();
  homeSection.hidden = true;
  openMicMapSection.hidden = true;
  lineupSection.hidden = true;
  addMicSection.hidden = false;
  reportSection.hidden = true;
  adminSection.hidden = true;
  halloweenSection.hidden = true;
  verificationSection.hidden = true;
  document.body.classList.remove('lineup-mode');
  document.body.classList.remove('openmicmap-mode');
  document.body.classList.remove('report-mode');
  document.body.classList.remove('admin-mode');
  document.body.classList.add('addmic-mode');
  scheduleAddMicPreview();
}

function showReportView() {
  if (verificationTabRequested) return;
  stopLineupRefreshTimer();
  homeSection.hidden = true;
  openMicMapSection.hidden = true;
  lineupSection.hidden = true;
  addMicSection.hidden = true;
  reportSection.hidden = false;
  adminSection.hidden = true;
  halloweenSection.hidden = true;
  verificationSection.hidden = true;
  document.body.classList.remove('lineup-mode');
  document.body.classList.remove('openmicmap-mode');
  document.body.classList.remove('addmic-mode');
  document.body.classList.remove('admin-mode');
  document.body.classList.add('report-mode');
  loadReportMicOptions();
}

function showAdminView() {
  if (verificationTabRequested) return;
  stopLineupRefreshTimer();
  homeSection.hidden = true;
  openMicMapSection.hidden = true;
  lineupSection.hidden = true;
  addMicSection.hidden = true;
  reportSection.hidden = true;
  adminSection.hidden = false;
  halloweenSection.hidden = true;
  verificationSection.hidden = true;
  document.body.classList.remove('lineup-mode');
  document.body.classList.remove('openmicmap-mode');
  document.body.classList.remove('addmic-mode');
  document.body.classList.remove('report-mode');
  document.body.classList.add('admin-mode');
}

function showLineupView() {
  if (verificationTabRequested) return;
  homeSection.hidden = true;
  openMicMapSection.hidden = true;
  lineupSection.hidden = false;
  addMicSection.hidden = true;
  reportSection.hidden = true;
  adminSection.hidden = true;
  halloweenSection.hidden = true;
  verificationSection.hidden = true;
  document.body.classList.add('lineup-mode');
  document.body.classList.remove('openmicmap-mode');
  document.body.classList.remove('addmic-mode');
  document.body.classList.remove('report-mode');
  document.body.classList.remove('admin-mode');
}

function showHalloweenView() {
  if (verificationTabRequested) return;
  stopLineupRefreshTimer();
  homeSection.hidden = true;
  openMicMapSection.hidden = true;
  lineupSection.hidden = true;
  addMicSection.hidden = true;
  reportSection.hidden = true;
  adminSection.hidden = true;
  halloweenSection.hidden = false;
  verificationSection.hidden = true;
  document.body.classList.remove('lineup-mode');
  document.body.classList.remove('openmicmap-mode');
  document.body.classList.remove('addmic-mode');
  document.body.classList.remove('report-mode');
  document.body.classList.remove('admin-mode');
}

function setActiveNav(view) {
  document.querySelectorAll('.nav-button').forEach((btn) => {
    const isActive = btn.dataset.view === view;
    btn.classList.toggle('text-red-400', isActive);
    btn.classList.toggle('text-zinc-400', !isActive);
    if (isActive) {
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.removeAttribute('aria-current');
    }
  });
}

// During the Friday lineup window (6:00 AM - 9:40 PM Seattle time) a
// "Tonight's Line Up" tab appears in the nav and opens the Rickshaw lineup.
// Outside the window the tab is hidden; the open mic list is always the
// landing view.
function isLineupWindowActive() {
  return !signupRequested && getSeattleScheduleMode() === 'lineup';
}

function updateLineupNavTab() {
  document.getElementById('lineupNavButton')?.classList.toggle('hidden', !isLineupWindowActive());
}
updateLineupNavTab();
window.setInterval(updateLineupNavTab, 60 * 1000);

updateSignupWindowStatus();
window.setInterval(updateSignupWindowStatus, 30 * 1000);

document.querySelectorAll('.nav-button').forEach((btn) => {
  btn.addEventListener('click', () => {
    let view = btn.dataset.view;
    // The lineup tab only exists during the Friday window; a tap on one left
    // over from before the window closed falls back to the open mic list.
    if (view === 'home' && !isLineupWindowActive()) view = 'openmicmap';
    setActiveNav(view);
    updateLineupNavTab();
    if (view === 'openmicmap') {
      showOpenMicMapView();
      renderOpenMicMapView();
    } else if (view === 'addmic') {
      showAddMicView();
    } else if (view === 'report') {
      showReportView();
    } else if (view === 'halloween') {
      showHalloweenView();
      refreshHalloweenSignupsOpen();
    } else if (view === 'admin') {
      showAdminView();
      loadAdminData();
    } else {
      loadLineup();
      startLineupRefreshTimer();
    }
  });
});

// Inside the StageTime app (?in=stagetime) the site's bottom bar is hidden; these buttons stand in for it.
if (new URLSearchParams(window.location.search).get('in') === 'stagetime') {
  document.documentElement.classList.add('in-stagetime');
}
document.querySelectorAll('[data-in-app-view]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const navButton = document.querySelector(`.nav-button[data-view="${btn.dataset.inAppView}"]`);
    if (navButton) navButton.click();
    window.scrollTo(0, 0);
  });
});

function formatListUpdateSummary(commitDates, nowMs) {
  if (!Array.isArray(commitDates)) return '';
  const dayMs = 24 * 60 * 60 * 1000;
  const times = commitDates
    .map((value) => Date.parse(value))
    .filter((time) => Number.isFinite(time) && time <= nowMs && time >= nowMs - 7 * dayMs);
  if (!times.length) return '';
  const dayKey = (ms) => new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date(ms));
  const latest = Math.max(...times);
  const dayDiff = Math.round((Date.parse(dayKey(nowMs)) - Date.parse(dayKey(latest))) / dayMs);
  let when = 'Updated ' + new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric'
  }).format(new Date(latest));
  if (dayDiff === 0) when = 'Updated today';
  if (dayDiff === 1) when = 'Updated yesterday';
  const count = times.length;
  return when + ' \u00b7 ' + count + (count === 1 ? ' update' : ' updates') + ' this week';
}

function loadListUpdateSummary() {
  const line = document.getElementById('openMicListUpdateLine');
  if (!line || typeof fetch !== 'function') return;
  const show = (dates) => {
    const text = formatListUpdateSummary(dates, Date.now());
    if (!text) return;
    line.textContent = '\u2713 ' + text;
    line.hidden = false;
  };
  const cacheKey = 'stagetimeListUpdates';
  try {
    const cached = JSON.parse(sessionStorage.getItem(cacheKey) || 'null');
    if (cached && Array.isArray(cached.dates) && Date.now() - cached.at < 60 * 60 * 1000) {
      show(cached.dates);
      return;
    }
  } catch (error) {
    console.warn('List update cache unreadable', error);
  }
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const url = 'https://api.github.com/repos/viraone/slotted-killer/commits?path=data/open-mics.json&per_page=100&since=' + encodeURIComponent(since);
  fetch(url, { headers: { Accept: 'application/vnd.github+json' } })
    .then((response) => (response.ok ? response.json() : Promise.reject(new Error('GitHub replied ' + response.status))))
    .then((commits) => {
      const dates = Array.isArray(commits)
        ? commits.map((item) => item && item.commit && item.commit.committer && item.commit.committer.date).filter(Boolean)
        : [];
      try {
        sessionStorage.setItem(cacheKey, JSON.stringify({ at: Date.now(), dates }));
      } catch (error) {
        console.warn('List update cache not saved', error);
      }
      show(dates);
    })
    .catch((error) => console.warn('List update line unavailable', error));
}

loadListUpdateSummary();

function hasSeenDistancePinHint() {
  try {
    return localStorage.getItem('stagetimeDistancePinSeen') === '1';
  } catch {
    return false;
  }
}

function markDistancePinHintSeen() {
  try {
    localStorage.setItem('stagetimeDistancePinSeen', '1');
  } catch {
  }
}

function toggleOpenMicDistance() {
  markDistancePinHintSeen();
  const buttonText = document.getElementById('openMicLocationButtonText');

  // Toggle OFF if already active
  if (userOpenMicLocation) {
    userOpenMicLocation = null;
    openMicReachabilityRequests.clear();
    buttonText.textContent = 'Show Distance';
    openMicLocationStatus.textContent = 'Tap Show Distance to see how far each mic is.';
    renderOpenMicMapView();
    return;
  }

  // Otherwise, toggle ON
  if (!navigator.geolocation) {
    openMicLocationStatus.textContent = 'Geolocation is not supported by your browser.';
    return;
  }

  buttonText.textContent = 'Locating…';
  openMicLocationStatus.textContent = 'Requesting location permissions…';

  navigator.geolocation.getCurrentPosition(
    (position) => {
      userOpenMicLocation = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude
      };
      buttonText.textContent = 'Disable Distance';
      openMicLocationStatus.textContent = 'Showing distances from your current location.';
      renderOpenMicMapView();
    },
    (error) => {
      console.error('Geolocation error:', error);
      userOpenMicLocation = null;
      buttonText.textContent = 'Show Distance';
      openMicLocationStatus.textContent = 'Location access denied or unavailable.';
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

openMicLocationButton.addEventListener('click', toggleOpenMicDistance);

// --- Open Mic Map ---
const OPEN_MIC_JSON_URL = 'data/open-mics.json';
// Mics approved in the admin panel, merged in on top of the JSON file above.
const PUBLISHED_OPEN_MICS_URL =
  `${SUPABASE_URL}/rest/v1/published_open_mics?select=record&is_active=eq.true`;
const OPEN_MIC_DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const OPEN_MIC_CALENDAR_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EARTH_RADIUS_MILES = 3958.8;
const ESTIMATED_ROAD_DISTANCE_MULTIPLIER = 1.25;
const ESTIMATED_METRO_SPEED_MPH = 25;
const ESTIMATED_TRANSIT_SPEED_MPH = 12;
const OPEN_MIC_ARRIVAL_BUFFER_MINUTES = 15;
const OPEN_MIC_COORDINATE_OVERRIDES = {
  'spice-of-life-variety-open-mic-darren-s-speakeasy-renton-wa': {
    latitude: 47.4797,
    longitude: -122.2031
  }
};
let selectedOpenMicDayName = null;
let selectedOpenMicType = 'all';
let userOpenMicLocation = null;
let openMicSearchQuery = '';
let openMicSearchMics = [];
let openMicSearchSuggestionIndex = -1;
let activeOpenMicId = null;
let openMicSearchMissTimer = null;
const loggedOpenMicSearchMisses = new Set();
const openMicReachabilityRequests = new Set();

openMicDayButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const dayName = button.dataset.openMicDay;
    if (!OPEN_MIC_CALENDAR_DAYS.includes(dayName)) return;

    if (compactOpenMicSearchText(openMicSearchQuery)) {
      const heading = openMicMapList.querySelector(`[data-open-mic-search-day="${dayName}"]`);
      if (heading) heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    selectedOpenMicDayName = dayName;
    renderOpenMicMapView();
  });
});

openMicTypeButtons.forEach((button) => {
  button.addEventListener('click', () => {
    selectedOpenMicType = button.dataset.openMicType;
    setOpenMicTypeMenuOpen(false);
    renderOpenMicMapView();
    if (openMicTypeToggle) openMicTypeToggle.focus();
  });
});

if (openMicTypeToggle && openMicTypeMenu) {
  openMicTypeToggle.addEventListener('click', () => {
    setOpenMicTypeMenuOpen(openMicTypeMenu.hidden);
  });
  document.addEventListener('click', (event) => {
    if (openMicTypeMenu.hidden) return;
    if (openMicTypeToggle.contains(event.target) || openMicTypeMenu.contains(event.target)) return;
    setOpenMicTypeMenuOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || openMicTypeMenu.hidden) return;
    setOpenMicTypeMenuOpen(false);
    openMicTypeToggle.focus();
  });
}

if (openMicSearchInput && openMicSearchClear && openMicSearchSuggestions) {
  openMicSearchQuery = (new URLSearchParams(window.location.search).get('city') || '').slice(0, 60);
  openMicSearchInput.value = openMicSearchQuery;
  openMicSearchClear.hidden = openMicSearchQuery === '';
  openMicMapDateLabel.setAttribute('aria-live', 'polite');
  openMicSearchInput.setAttribute('role', 'combobox');
  openMicSearchInput.setAttribute('aria-autocomplete', 'list');
  openMicSearchInput.setAttribute('aria-controls', 'openMicSearchSuggestions');
  openMicSearchInput.setAttribute('aria-expanded', 'false');
  openMicSearchInput.addEventListener('focus', renderOpenMicSearchSuggestions);
  openMicSearchInput.addEventListener('blur', renderOpenMicSearchSuggestions);
  openMicSearchSuggestions.addEventListener('mousedown', (event) => event.preventDefault());
  openMicSearchInput.addEventListener('input', () => setOpenMicSearchQuery(openMicSearchInput.value));
  openMicSearchInput.addEventListener('keydown', (event) => {
    const suggestions = getOpenMicSearchSuggestions(openMicSearchMics, openMicSearchQuery);
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && suggestions.length > 0) {
      event.preventDefault();
      const next = openMicSearchSuggestionIndex + (event.key === 'ArrowDown' ? 1 : -1);
      openMicSearchSuggestionIndex = next >= suggestions.length ? -1 : next < -1 ? suggestions.length - 1 : next;
      renderOpenMicSearchSuggestions();
      return;
    }
    if (event.key === 'Enter') {
      const picked = suggestions[openMicSearchSuggestionIndex];
      openMicSearchInput.blur();
      if (picked) setOpenMicSearchQuery(picked.label);
    }
    if (event.key === 'Escape') {
      setOpenMicSearchQuery('');
      openMicSearchInput.blur();
    }
  });
  openMicSearchClear.addEventListener('click', () => {
    setOpenMicSearchQuery('');
    openMicSearchInput.focus();
  });
}

const isLocalOpenMicDevelopment = ['localhost', '127.0.0.1', '::1']
  .includes(window.location.hostname);

function isOpenMicDayActive(value) {
  return /^y/i.test(String(value || '').trim());
}

function parseTimeStringToMinutes(text) {
  const value = String(text || '').trim();
  if (!value) return null;
  const ampmMatch = /(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m?\.?/i.exec(value);
  if (ampmMatch) {
    let hour = Number(ampmMatch[1]) % 12;
    const minute = ampmMatch[2] ? Number(ampmMatch[2]) : 0;
    if (/p/i.test(ampmMatch[3])) hour += 12;
    return hour * 60 + minute;
  }
  const militaryMatch = /^(\d{1,2}):(\d{2})$/.exec(value);
  if (militaryMatch) {
    const hour = Number(militaryMatch[1]);
    const minute = Number(militaryMatch[2]);
    if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) return hour * 60 + minute;
  }
  return null;
}

function parseSignupStartTimes(rawTime) {
  const text = String(rawTime || '').trim();
  if (!text) return { signupMinutes: null, startMinutes: null, endMinutes: null };
  const slashIndex = text.indexOf('/');
  const signupPart = slashIndex === -1 ? '' : text.slice(0, slashIndex);
  const startPart = slashIndex === -1 ? text : text.slice(slashIndex + 1);
  const dashIndex = startPart.indexOf('-');
  const startOnly = dashIndex === -1 ? startPart : startPart.slice(0, dashIndex);
  const endOnly = dashIndex === -1 ? '' : startPart.slice(dashIndex + 1);
  const signupMinutes = parseTimeStringToMinutes(signupPart);
  const startMinutes = parseTimeStringToMinutes(startOnly) ?? signupMinutes;
  const endMinutes = parseTimeStringToMinutes(endOnly);
  return { signupMinutes, startMinutes, endMinutes };
}

// Hosts hand us either a link or a phone number. Links open in a new tab and
// say "Contact"; a phone number dials and shows the digits, so it is obvious
// on a card that calling is the only way to reach that mic.
function normalizeOpenMicContact(value) {
  const text = String(value || '').trim();
  if (!text) return { href: '', label: '', isLink: false };
  if (/^https?:\/\//i.test(text)) return { href: text, label: 'Contact', isLink: true };

  const digits = text.replace(/\D/g, '');
  const national = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
  if (national.length !== 10) return { href: '', label: '', isLink: false };
  return { href: `tel:+1${national}`, label: text, isLink: false };
}

// Hosts mark the odd week off ("not on the November list") with a date string
// on recurrence.skipDates. Keep only well-formed YYYY-MM-DD strings so a typo
// in the data can never crash the list or hide a mic on every date.
function normalizeSkipDates(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((date) => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date.trim()))
    .map((date) => date.trim());
}

// The venue-calendar bot writes confirmedThrough and checkedAt as YYYY-MM-DD
// strings. Anything else becomes null so a typo cannot hide a mic or print a
// broken "checked on" note.
function normalizeDateKey(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())
    ? value.trim()
    : null;
}

function normalizeOpenMicRecord(record) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) return null;
  const name = String(record.name || '').trim();
  if (!name) return null;

  const rawTime = String(record.timeSignupStart || '').trim();
  const { signupMinutes, startMinutes, endMinutes } = parseSignupStartTimes(rawTime);

  const days = {};
  OPEN_MIC_DAY_NAMES.forEach((day) => {
    days[day] = isOpenMicDayActive(record[day.toLowerCase()]);
  });

  const website = String(record.webSignup || '').trim();
  const contact = normalizeOpenMicContact(record.contact);
  const listLabel = String(record.listLabel || '').trim();
  const listUrl = String(record.listUrl || '').trim();
  const coordinateOverride = OPEN_MIC_COORDINATE_OVERRIDES[String(record.id || '').trim()];
  const latitude = Number(record.latitude ?? coordinateOverride?.latitude);
  const longitude = Number(record.longitude ?? coordinateOverride?.longitude);

  // Per-holiday confirmations keyed YYYY-MM-DD. Checked inline because the
  // vm-based tests load this function on its own, without extra helpers. A
  // malformed entry is dropped rather than shown as a confirmation.
  const holidayConfirmed = {};
  if (record.holidayConfirmed && typeof record.holidayConfirmed === 'object' && !Array.isArray(record.holidayConfirmed)) {
    Object.entries(record.holidayConfirmed).forEach(([holidayDate, entry]) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(holidayDate)) return;
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return;
      const confirmedOn = typeof entry.confirmedOn === 'string' ? entry.confirmedOn.trim() : '';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(confirmedOn)) return;
      if (entry.source !== 'host' && entry.source !== 'venue-post') return;
      holidayConfirmed[holidayDate] = { confirmedOn, source: entry.source };
    });
  }

  return {
    id: String(record.id || '').trim(),
    name,
    venue: String(record.venue || '').trim(),
    address: String(record.location || '').trim(),
    rawTime,
    signupMinutes,
    startMinutes,
    endMinutes,
    days,
    recurrence: record.recurrence && typeof record.recurrence === 'object' && !Array.isArray(record.recurrence)
      ? {
        ...record.recurrence,
        skipDates: normalizeSkipDates(record.recurrence.skipDates),
        // Checked inline because the vm-based tests load this function on its
        // own, without the normalizeDateKey helper.
        confirmedThrough: typeof record.recurrence.confirmedThrough === 'string'
          && /^\d{4}-\d{2}-\d{2}$/.test(record.recurrence.confirmedThrough.trim())
          ? record.recurrence.confirmedThrough.trim()
          : null,
        checkedAt: typeof record.recurrence.checkedAt === 'string'
          && /^\d{4}-\d{2}-\d{2}$/.test(record.recurrence.checkedAt.trim())
          ? record.recurrence.checkedAt.trim()
          : null
      }
      : null,
    anchorDate: String(record.anchorDate || record.recurrence?.anchorDate || record.recurrence?.startDate || '').trim(),
    recurrenceText: String(record.recurrenceText || '').trim(),
    signupType: String(record.signupType || '').trim().toLowerCase(),
    signupDetails: String(record.signupDetails || record.signupInstructions || '').trim(),
    showWhenInactive: record.showWhenInactive === true,
    holidayConfirmed,
    price: String(record.priceForTime || '').trim(),
    micType: String(record.openMicType || '').trim(),
    ageRequirement: String(record.ageRequirement || '').trim(),
    notes: String(record.requirementsInfo || '').trim(),
    signupLocationNote: String(record.signupLocationNote || '').trim(),
    parkingHuntMinutes: Number.isFinite(Number(record.parkingHuntMins))
      ? Math.max(0, Math.round(Number(record.parkingHuntMins)))
      : null,
    host: String(record.host || '').trim(),
    hostSchedule: normalizeHostSchedule(record.hostSchedule),
    featureSchedule: normalizeHostSchedule(record.featureSchedule),
    wheelchairAccessible: record.wheelchairAccessible === true,
    website: /^https?:\/\//i.test(website) ? website : '',
    contact: contact.href,
    contactLabel: contact.label,
    contactIsLink: contact.isLink,
    listLabel,
    listUrl: /^https?:\/\//i.test(listUrl) ? listUrl : '',
    latitude: Number.isFinite(latitude) && latitude >= -90 && latitude <= 90 ? latitude : null,
    longitude: Number.isFinite(longitude) && longitude >= -180 && longitude <= 180 ? longitude : null
  };
}



// Per-date hosts (e.g. the MC scraped from the BARK monthly list), keyed YYYY-MM-DD.
// Also used for featureSchedule (the featured comic named on a show's flyer).
function normalizeHostSchedule(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value)
      .filter(([date, host]) => /^\d{4}-\d{2}-\d{2}$/.test(date) && String(host || '').trim())
      .map(([date, host]) => [date, String(host).trim()])
  );
}

function formatSeattleIsoDate(date) {
  const seattle = getSeattleNow(date);
  return `${seattle.year}-${String(seattle.month).padStart(2, '0')}-${String(seattle.dayOfMonth).padStart(2, '0')}`;
}

function getOpenMicHost(mic, date) {
  if (date instanceof Date && !Number.isNaN(date.getTime())) {
    const scheduled = mic.hostSchedule?.[formatSeattleIsoDate(date)];
    if (scheduled) return scheduled;
  }
  return mic.host;
}

// A feature only exists for the dates a flyer names; there is no default.
function getOpenMicFeature(mic, date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  return mic.featureSchedule?.[formatSeattleIsoDate(date)] || '';
}

// Mics approved in the admin panel live in Supabase rather than the JSON file, so
// they show up without a redeploy. On an id collision the file wins: once a record
// has been folded into data/open-mics.json that git-reviewed copy is the one to
// trust, and the panel flags the leftover published row so it can be hidden.
function mergeOpenMicRecords(fileRecords, publishedRecords) {
  const byId = new Map();
  const add = (record) => {
    if (!record || typeof record !== 'object' || Array.isArray(record)) return;
    const id = String(record.id || '').trim().toLowerCase();
    // Records without an id can't collide, so keep every one of them.
    const key = id || `untitled:${byId.size}`;
    if (byId.has(key)) return;
    byId.set(key, record);
  };
  (Array.isArray(fileRecords) ? fileRecords : []).forEach(add);
  (Array.isArray(publishedRecords) ? publishedRecords : []).forEach(add);
  return [...byId.values()];
}

// A Supabase hiccup must never blank the list: the JSON file alone is a fine page.
async function fetchPublishedOpenMicRecords() {
  try {
    const response = await fetch(PUBLISHED_OPEN_MICS_URL, {
      headers: { apikey: SUPABASE_ANON_KEY, authorization: `Bearer ${SUPABASE_ANON_KEY}` }
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const rows = await response.json();
    return Array.isArray(rows) ? rows.map((row) => row?.record).filter(Boolean) : [];
  } catch (err) {
    console.error('Unable to load published open mics:', err);
    return [];
  }
}

let openMicDataPromise = null;
function loadOpenMicData() {
  if (!openMicDataPromise) {
    openMicDataPromise = (async () => {
      const [fileRecords, publishedRecords] = await Promise.all([
        (async () => {
          const response = await fetch(OPEN_MIC_JSON_URL);
          if (!response.ok) throw new Error(`Failed to fetch open mic JSON: HTTP ${response.status}`);
          const records = await response.json();
          if (!Array.isArray(records)) throw new Error('Open mic JSON must contain an array of records');
          return records;
        })(),
        fetchPublishedOpenMicRecords()
      ]);
      return mergeOpenMicRecords(fileRecords, publishedRecords)
        .map(normalizeOpenMicRecord)
        .filter(Boolean);
    })().catch((err) => {
      openMicDataPromise = null;
      throw err;
    });
  }
  return openMicDataPromise;
}

// Called after the admin panel publishes or hides a mic, so the next render refetches.
function invalidateOpenMicData() {
  openMicDataPromise = null;
}

function getSeattleNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    weekday: 'long',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return {
    dayName: values.weekday,
    year: Number(values.year),
    month: Number(values.month),
    dayOfMonth: Number(values.day),
    minutesSinceMidnight: Number(values.hour) * 60 + Number(values.minute)
  };
}

// The five holidays the open mic list labels. Thanksgiving is the fourth
// Thursday of November, which always falls on Nov 22-28. The check reads the
// Seattle calendar date, so a late-night page visit cannot roll the holiday.
function getOpenMicHoliday(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return null;
  const { month, dayOfMonth, dayName } = getSeattleNow(date);
  if (month === 11 && dayName === 'Thursday' && dayOfMonth >= 22 && dayOfMonth <= 28) {
    return { name: 'Thanksgiving' };
  }
  if (month === 12 && dayOfMonth === 24) return { name: 'Christmas Eve' };
  if (month === 12 && dayOfMonth === 25) return { name: 'Christmas Day' };
  if (month === 12 && dayOfMonth === 31) return { name: "New Year's Eve" };
  if (month === 1 && dayOfMonth === 1) return { name: "New Year's Day" };
  return null;
}

function getWeekdayOccurrenceInMonth(dayOfMonth) {
  return Math.floor((Number(dayOfMonth) - 1) / 7) + 1;
}

function getNextSeattleWeekdayDate(dayName, date = new Date()) {
  const seattleNow = getSeattleNow(date);
  const currentDayIndex = OPEN_MIC_CALENDAR_DAYS.indexOf(seattleNow.dayName);
  const selectedDayIndex = OPEN_MIC_CALENDAR_DAYS.indexOf(dayName);
  const daysAhead = (selectedDayIndex - currentDayIndex + 7) % 7;
  return {
    date: new Date(Date.UTC(seattleNow.year, seattleNow.month - 1, seattleNow.dayOfMonth + daysAhead, 20)),
    isToday: daysAhead === 0
  };
}

function formatSeattleCalendarDate(date) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(date);
}

function getChangeReportTypeLabel(type) {
  switch (String(type || '').trim()) {
    case 'not_this_date':
      return 'Not happening on a certain date';
    case 'closed_for_good':
      return 'No longer happening';
    case 'time_change':
      return 'Time change';
    case 'venue_change':
      return 'Venue or address change';
    case 'other':
      return 'Something else';
    default:
      return 'Something else';
  }
}

// Validates the report form fields and builds the edge function body. Pure and
// DOM-free so test_report_change.js can load it with vm.
function buildChangeReportPayload(fields = {}) {
  const micId = String(fields.micId ?? '').trim();
  const micName = String(fields.micName ?? '').trim();
  const changeType = String(fields.changeType ?? '').trim();
  const showDate = String(fields.showDate ?? '').trim();
  const comment = String(fields.comment ?? '').trim();
  const email = String(fields.email ?? '').trim().toLowerCase();
  const pageUrl = String(fields.pageUrl ?? '').trim();

  if (!micName) return { ok: false, error: 'Pick the open mic.' };
  if (!['not_this_date', 'closed_for_good', 'time_change', 'venue_change', 'other'].includes(changeType)) {
    return { ok: false, error: 'Pick what changed.' };
  }
  if (showDate) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(showDate);
    const year = match ? Number(match[1]) : NaN;
    const month = match ? Number(match[2]) : NaN;
    const dayOfMonth = match ? Number(match[3]) : NaN;
    const date = match ? new Date(Date.UTC(year, month - 1, dayOfMonth)) : null;
    const isRealDate = Boolean(match)
      && date.getUTCFullYear() === year
      && date.getUTCMonth() === month - 1
      && date.getUTCDate() === dayOfMonth;
    if (!isRealDate) return { ok: false, error: 'Pick the date that is not happening.' };
  }
  if (changeType === 'not_this_date' && !showDate) {
    return { ok: false, error: 'Pick the date that is not happening.' };
  }
  if (!comment) return { ok: false, error: 'Tell us what changed.' };
  if (comment.length > 2000) return { ok: false, error: 'Keep the comment under 2000 characters.' };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'That email address does not look valid.' };
  }

  return {
    ok: true,
    payload: {
      mic_id: micId || null,
      mic_name: micName,
      show_date: showDate || null,
      change_type: changeType,
      comment,
      reporter_email: email || null,
      page_url: pageUrl || null,
      company: ''
    }
  };
}

// UTC keeps the weekday from shifting when the page's timezone changes.
function formatChangeReportDate(isoDate) {
  const text = String(isoDate || '').trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return '';
  const year = Number(match[1]);
  const month = Number(match[2]);
  const dayOfMonth = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, dayOfMonth));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== dayOfMonth) {
    return '';
  }
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(date);
}

function updateOpenMicDaySelector(dayName) {
  openMicDayButtons.forEach((button) => {
    const isSelected = button.dataset.openMicDay === dayName;
    button.setAttribute('aria-pressed', String(isSelected));
    button.classList.toggle('border-[#00C805]', isSelected);
    button.classList.toggle('bg-[#00C805]', isSelected);
    button.classList.toggle('text-black', isSelected);
    button.classList.toggle('font-black', isSelected);
    button.classList.toggle('border-zinc-700', !isSelected);
    button.classList.toggle('bg-transparent', !isSelected);
    button.classList.toggle('text-zinc-400', !isSelected);
  });
}

function updateOpenMicTypeFilter(selectedType) {
  openMicTypeButtons.forEach((button) => {
    const isSelected = button.dataset.openMicType === selectedType;
    button.setAttribute('aria-pressed', String(isSelected));
    button.classList.toggle('border-[#00C805]', isSelected);
    button.classList.toggle('bg-[#00C805]', isSelected);
    button.classList.toggle('text-black', isSelected);
    button.classList.toggle('font-black', isSelected);
    button.classList.toggle('border-zinc-700', !isSelected);
    button.classList.toggle('bg-transparent', !isSelected);
    button.classList.toggle('text-zinc-400', !isSelected);
    button.classList.toggle('font-bold', !isSelected);
  });
  if (openMicTypeLabel) openMicTypeLabel.textContent = getOpenMicTypeFilterLabel(selectedType);
}

// Buckets the free-text openMicType field into the filter categories. There is
// no clean "music-only" category in the data — every music mention is paired
// with comedy or filed under variety — so comedy-only mics are their own
// bucket and everything else with a type falls under Music & Variety.
function classifyOpenMicCategory(micType) {
  const text = String(micType || '').toLowerCase();
  if (!text) return null;
  const mentionsOtherTalent = /music|variety|mix|anything|talent|voice/.test(text);
  return mentionsOtherTalent ? 'variety' : 'comedy';
}

function getOpenMicTypeFilterLabel(type) {
  if (type === 'comedy') return 'Comedy only';
  if (type === 'variety') return 'Mix music';
  return 'All mics';
}

function countOpenMicsByCategory(mics) {
  if (!Array.isArray(mics)) return { all: 0, comedy: 0, variety: 0 };
  let comedy = 0;
  let variety = 0;
  mics.forEach((mic) => {
    const category = classifyOpenMicCategory(mic.micType);
    if (category === 'comedy') comedy += 1;
    else if (category === 'variety') variety += 1;
  });
  return { all: mics.length, comedy, variety };
}

function formatOpenMicTypeCount(count) {
  if (typeof count !== 'number' || !Number.isFinite(count) || count < 0) return '';
  return `· ${count} ${count === 1 ? 'mic' : 'mics'}`;
}

function setOpenMicTypeMenuOpen(isOpen) {
  if (!openMicTypeToggle || !openMicTypeMenu) return;
  openMicTypeMenu.hidden = !isOpen;
  openMicTypeToggle.setAttribute('aria-expanded', String(Boolean(isOpen)));
}

function updateOpenMicTypeCounts(counts) {
  if (!counts) {
    if (openMicTypeCount) openMicTypeCount.textContent = '';
    openMicTypeCountItems.forEach((element) => {
      element.textContent = '';
    });
    return;
  }
  const key = selectedOpenMicType === 'comedy' || selectedOpenMicType === 'variety'
    ? selectedOpenMicType
    : 'all';
  if (openMicTypeCount) openMicTypeCount.textContent = formatOpenMicTypeCount(counts[key]);
  openMicTypeCountItems.forEach((element) => {
    const itemKey = element.dataset.openMicTypeCount;
    if (itemKey === 'all' || itemKey === 'comedy' || itemKey === 'variety') {
      element.textContent = String(counts[itemKey]);
    } else {
      element.textContent = '';
    }
  });
}

function getOpenMicCity(mic) {
  const match = /([^,]+),\s*[A-Z]{2}\b/.exec(String((mic && mic.address) || ''));
  return match ? match[1].trim() : '';
}

function compactOpenMicSearchText(text) {
  return String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function spacedOpenMicSearchText(text) {
  return String(text || '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

function openMicMatchesSearch(mic, query) {
  const compactQuery = compactOpenMicSearchText(query);
  if (!compactQuery) return true;
  if (compactOpenMicSearchText(getOpenMicCity(mic)).startsWith(compactQuery)) return true;
  const spacedQuery = ` ${spacedOpenMicSearchText(query)}`;
  return [mic.name, mic.venue, mic.address, mic.host, mic.micType]
    .some((field) => ` ${spacedOpenMicSearchText(field)}`.includes(spacedQuery));
}

function stripOpenMicSearchState(query) {
  const text = String(query || '').trim();
  const stripped = text.replace(/[\s,]+(wa|wash|washington|or|oregon)\.?$/i, '').trim();
  return compactOpenMicSearchText(stripped) ? stripped : text;
}

function isOpenMicSearchTypo(typed, target) {
  if (typed.length < 4 || !target || typed === target) return false;
  if (Math.abs(typed.length - target.length) > 1) return false;
  let start = 0;
  while (start < typed.length && start < target.length && typed[start] === target[start]) start += 1;
  let endTyped = typed.length - 1;
  let endTarget = target.length - 1;
  while (endTyped >= start && endTarget >= start && typed[endTyped] === target[endTarget]) {
    endTyped -= 1;
    endTarget -= 1;
  }
  const leftTyped = endTyped - start + 1;
  const leftTarget = endTarget - start + 1;
  if (leftTyped <= 1 && leftTarget <= 1) return true;
  return leftTyped === 2 && leftTarget === 2
    && typed[start] === target[start + 1] && typed[start + 1] === target[start];
}

function filterOpenMicsBySearch(mics, query) {
  const text = stripOpenMicSearchState(query);
  const compactQuery = compactOpenMicSearchText(text);
  if (!compactQuery) return mics;
  const cityMatches = mics.filter((mic) => compactOpenMicSearchText(getOpenMicCity(mic)).startsWith(compactQuery));
  if (cityMatches.length > 0) return cityMatches;
  const wordMatches = mics.filter((mic) => openMicMatchesSearch(mic, text));
  if (wordMatches.length > 0) return wordMatches;
  const spacedQuery = ` ${spacedOpenMicSearchText(text)}`;
  const noteMatches = mics.filter((mic) => ` ${spacedOpenMicSearchText(mic.notes)}`.includes(spacedQuery));
  if (noteMatches.length > 0) return noteMatches;
  return mics.filter((mic) => isOpenMicSearchTypo(compactQuery, compactOpenMicSearchText(getOpenMicCity(mic))));
}

function getOpenMicCityCounts(mics) {
  const counts = new Map();
  mics.forEach((mic) => {
    const city = getOpenMicCity(mic);
    if (city) counts.set(city, (counts.get(city) || 0) + 1);
  });
  return [...counts.entries()]
    .map(([city, count]) => ({ city, count }))
    .sort((a, b) => b.count - a.count || a.city.localeCompare(b.city));
}

function getOpenMicSearchTitle(mics, query) {
  const cities = [...new Set(mics.map((mic) => getOpenMicCity(mic)).filter(Boolean))];
  const compactQuery = compactOpenMicSearchText(stripOpenMicSearchState(query));
  const compactCity = cities.length === 1 ? compactOpenMicSearchText(cities[0]) : '';
  return compactCity && compactQuery && (compactCity.startsWith(compactQuery) || isOpenMicSearchTypo(compactQuery, compactCity))
    ? cities[0]
    : 'Search results';
}

function parseOpenMicSearchQuery(query) {
  const dayWords = {
    sunday: 'Sunday', sun: 'Sunday', monday: 'Monday', mon: 'Monday',
    tuesday: 'Tuesday', tue: 'Tuesday', tues: 'Tuesday', wednesday: 'Wednesday', wed: 'Wednesday',
    thursday: 'Thursday', thu: 'Thursday', thur: 'Thursday', thurs: 'Thursday',
    friday: 'Friday', fri: 'Friday', saturday: 'Saturday', sat: 'Saturday',
    today: 'today', tonight: 'today', tomorrow: 'tomorrow'
  };
  let day = '';
  const kept = [];
  String(query || '').trim().split(/\s+/).filter(Boolean).forEach((word) => {
    const key = word.toLowerCase().replace(/[^a-z]/g, '');
    const found = [key, key.replace(/s$/, '')].find((name) => Object.prototype.hasOwnProperty.call(dayWords, name));
    if (found && !day) day = dayWords[found];
    else kept.push(word);
  });
  const words = day ? kept.filter((word) => !/^(on|this)$/i.test(word)) : kept;
  return { text: words.join(' '), day };
}

function filterOpenMicSearchEntriesByDay(entries, day, tomorrowLabel) {
  if (day === 'today') return entries.filter((entry) => entry.isToday);
  if (day === 'tomorrow') return entries.filter((entry) => Boolean(entry.dateLabel) && entry.dateLabel === tomorrowLabel);
  return entries.filter((entry) => entry.dayName === day || Boolean(entry.mic.days && entry.mic.days[day]));
}

function planOpenMicSearch(allMics, rawQuery, buildEntries, tomorrowLabel) {
  const parsed = parseOpenMicSearchQuery(rawQuery);
  const compactRaw = compactOpenMicSearchText(stripOpenMicSearchState(rawQuery));
  const namesCity = allMics.some((mic) => compactOpenMicSearchText(getOpenMicCity(mic)).startsWith(compactRaw));
  if (parsed.day && !namesCity) {
    const dayMics = compactOpenMicSearchText(parsed.text) ? filterOpenMicsBySearch(allMics, parsed.text) : allMics;
    const dayEntries = filterOpenMicSearchEntriesByDay(buildEntries(dayMics, parsed.day), parsed.day, tomorrowLabel);
    if (dayEntries.length > 0) return { query: parsed.text, day: parsed.day, entries: dayEntries };
  }
  return { query: rawQuery, day: '', entries: buildEntries(filterOpenMicsBySearch(allMics, rawQuery)) };
}

function getOpenMicCitySuggestions(cityCounts, query) {
  const compactQuery = compactOpenMicSearchText(query);
  if (!compactQuery) return [];
  const matches = cityCounts.filter(({ city }) => compactOpenMicSearchText(city).startsWith(compactQuery));
  if (matches.length === 1 && compactOpenMicSearchText(matches[0].city) === compactQuery) return [];
  return matches.slice(0, 6);
}

function getOpenMicSuggestionSplit(city, query) {
  let remaining = compactOpenMicSearchText(query).length;
  let index = 0;
  while (index < city.length && remaining > 0) {
    if (/[a-z0-9]/i.test(city[index])) remaining -= 1;
    index += 1;
  }
  return index;
}

function getOpenMicSearchSuggestions(mics, query) {
  if (!compactOpenMicSearchText(query)) return [];
  const cities = getOpenMicCitySuggestions(getOpenMicCityCounts(mics), query)
    .map(({ city, count }) => ({ kind: 'city', label: city, detail: `${count} ${count === 1 ? 'mic' : 'mics'}` }));
  const spacedQuery = spacedOpenMicSearchText(query);
  const seen = new Set();
  const names = [];
  mics.forEach((mic) => {
    const label = ` ${spacedOpenMicSearchText(mic.name)}`.includes(` ${spacedQuery}`)
      ? mic.name
      : ` ${spacedOpenMicSearchText(mic.venue)}`.includes(` ${spacedQuery}`) ? mic.venue : '';
    if (!label || seen.has(label) || spacedOpenMicSearchText(label) === spacedQuery) return;
    seen.add(label);
    names.push({ kind: 'mic', label, detail: getOpenMicCity(mic) });
  });
  return [...cities, ...names].slice(0, 6);
}

function renderOpenMicSearchSuggestions() {
  const isFocused = document.activeElement === openMicSearchInput;
  const suggestions = isFocused ? getOpenMicSearchSuggestions(openMicSearchMics, openMicSearchQuery) : [];
  if (openMicSearchSuggestionIndex >= suggestions.length) openMicSearchSuggestionIndex = -1;
  const items = suggestions.map(({ kind, label, detail }, index) => {
    const isActive = index === openMicSearchSuggestionIndex;
    const item = document.createElement('li');
    item.setAttribute('role', 'option');
    item.setAttribute('aria-selected', String(isActive));
    item.className = `flex cursor-pointer items-center gap-3 px-3 py-2.5 text-base text-zinc-400 hover:bg-zinc-800${isActive ? ' bg-zinc-800' : ''}`;
    const split = kind === 'city' ? getOpenMicSuggestionSplit(label, openMicSearchQuery) : 0;
    const typed = document.createElement('span');
    typed.textContent = label.slice(0, split);
    const rest = document.createElement('span');
    rest.className = kind === 'city' ? 'font-bold text-zinc-50' : 'font-semibold text-zinc-200';
    rest.textContent = label.slice(split);
    const name = document.createElement('span');
    name.className = 'min-w-0 flex-1 truncate';
    name.append(typed, rest);
    const note = document.createElement('span');
    note.className = 'shrink-0 text-xs font-semibold text-zinc-500';
    note.textContent = detail;
    item.append(name, note);
    item.addEventListener('click', () => {
      openMicSearchInput.blur();
      setOpenMicSearchQuery(label);
    });
    return item;
  });
  openMicSearchSuggestions.replaceChildren(...items);
  openMicSearchSuggestions.hidden = items.length === 0;
  openMicSearchInput.setAttribute('aria-expanded', String(items.length > 0));
}

function setOpenMicSearchQuery(value) {
  openMicSearchQuery = String(value || '').slice(0, 60);
  if (openMicSearchInput.value !== openMicSearchQuery) openMicSearchInput.value = openMicSearchQuery;
  openMicSearchClear.hidden = openMicSearchQuery === '';
  const url = new URL(window.location.href);
  const city = openMicSearchQuery.trim();
  if (city) url.searchParams.set('city', city);
  else url.searchParams.delete('city');
  window.history.replaceState(window.history.state, '', url);
  openMicSearchSuggestionIndex = -1;
  renderOpenMicSearchSuggestions();
  renderOpenMicMapView();
}

function pickOpenMicSearchHighlightId(entries, minutesSinceMidnight) {
  const effectiveMinutes = (entry) => entry.mic.startMinutes ?? entry.mic.signupMinutes ?? 9999;
  const earliest = (list) => list.reduce((best, entry) => (effectiveMinutes(entry) < effectiveMinutes(best) ? entry : best), list[0]);
  const todays = entries.filter((entry) => entry.isToday);
  const started = todays.filter((entry) => effectiveMinutes(entry) <= minutesSinceMidnight);
  if (started.length > 0) {
    const currentTier = Math.max(...started.map(effectiveMinutes));
    return started.find((entry) => effectiveMinutes(entry) === currentTier).mic.id;
  }
  if (todays.length > 0) return earliest(todays).mic.id;
  const firstDated = entries.find((entry) => entry.date);
  if (!firstDated) return null;
  const sameDate = entries.filter((entry) => entry.date && entry.date.getTime() === firstDated.date.getTime());
  return earliest(sameDate).mic.id;
}

function scheduleOpenMicSearchMissLog(query) {
  clearTimeout(openMicSearchMissTimer);
  const text = String(query || '').trim().toLowerCase();
  if (text.length < 3 || loggedOpenMicSearchMisses.has(text)) return;
  if (!supabaseClient || !/(^|\.)stagetimepnw\.com$/.test(window.location.hostname)) return;
  openMicSearchMissTimer = setTimeout(() => {
    loggedOpenMicSearchMisses.add(text);
    supabaseClient.rpc('log_open_mic_search_miss', { p_query: text }).then(({ error }) => {
      if (error) console.error('Unable to log the search with no results:', error);
    });
  }, 2500);
}

function formatOpenMicSearchShortDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  }).format(date);
}

// "Today", "Tomorrow", then "Next up · in N days". Calendar-day maths is done
// on the Seattle date parts so a late-night page visit cannot roll the label.
function formatOpenMicSearchCountdownLabel(date, now = new Date()) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  const target = getSeattleNow(date);
  const today = getSeattleNow(now);
  const targetUtc = Date.UTC(target.year, target.month - 1, target.dayOfMonth);
  const todayUtc = Date.UTC(today.year, today.month - 1, today.dayOfMonth);
  const daysAway = Math.round((targetUtc - todayUtc) / 86400000);
  if (daysAway <= 0) return 'Today';
  if (daysAway === 1) return 'Tomorrow';
  return `Next up · in ${daysAway} days`;
}

function buildOpenMicSearchDayHeading(date, now = new Date()) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return { day: 'Date not posted', detail: '' };
  }
  const seattle = getSeattleNow(date);
  const monthDay = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    month: 'short',
    day: 'numeric'
  }).format(date);
  const target = getSeattleNow(date);
  const today = getSeattleNow(now);
  const targetUtc = Date.UTC(target.year, target.month - 1, target.dayOfMonth);
  const todayUtc = Date.UTC(today.year, today.month - 1, today.dayOfMonth);
  const daysAway = Math.round((targetUtc - todayUtc) / 86400000);
  const when = daysAway <= 0 ? 'Today' : daysAway === 1 ? 'Tomorrow' : `in ${daysAway} days`;
  return { day: seattle.dayName, detail: `${monthDay} · ${when}` };
}

function renderOpenMicSearchDayHeading(heading) {
  const wrap = document.createElement('div');
  wrap.className = 'open-mic-search-day-heading';
  const name = document.createElement('h3');
  name.className = 'open-mic-search-day-heading-name';
  name.textContent = heading.day;
  wrap.append(name);
  if (heading.detail) {
    const detail = document.createElement('span');
    detail.className = 'open-mic-search-day-heading-detail';
    detail.textContent = heading.detail;
    wrap.append(detail);
  }
  return wrap;
}

function getOpenMicSearchStartMinutes(mic) {
  const minutes = mic ? (mic.startMinutes ?? mic.signupMinutes) : null;
  return Number.isFinite(minutes) ? minutes : null;
}

// A skip date beats recurrence. Only flag mics that would normally run today,
// so an unrelated skipped date never puts "Skipped today" on a card.
function openMicSearchWasSkippedToday(mic, seattleNow) {
  const recurrence = mic && mic.recurrence;
  if (!recurrence || !Array.isArray(recurrence.skipDates) || !seattleNow) return false;
  const dateKey = `${seattleNow.year}-${String(seattleNow.month).padStart(2, '0')}-${String(seattleNow.dayOfMonth).padStart(2, '0')}`;
  if (!recurrence.skipDates.includes(dateKey)) return false;
  const weekday = seattleNow.dayName;
  return Boolean(mic.days && mic.days[weekday])
    || String(recurrence.weekday || '').toLowerCase() === weekday.toLowerCase()
    || (Array.isArray(recurrence.additionalDates) && recurrence.additionalDates.includes(dateKey));
}

// Finds the soonest earlier date with a mic near the matched mics. It is a
// pure data helper so the vm-based tests can exercise all of the date rules:
// 1-3 matched mics, none still to come today, a future next result, known
// coordinates, recurrence/skipDates, 15 straight-line miles, and today's mics
// that already started are dropped.
function pickOpenMicSearchNearby(allMics, entries, now = new Date()) {
  if (!Array.isArray(allMics) || !Array.isArray(entries)) return null;
  if (entries.length < 1 || entries.length > 3) return null;

  const seattleNow = getSeattleNow(now);
  const todayKey = formatSeattleIsoDate(now);
  const matchedMics = [];
  const matchedIds = new Set();
  entries.forEach((entry) => {
    if (!entry || !entry.mic) return;
    matchedMics.push(entry.mic);
    matchedIds.add(entry.mic.id);
  });
  if (matchedMics.length !== entries.length) return null;

  const stillToComeToday = entries.some((entry) => {
    if (!(entry.date instanceof Date) || Number.isNaN(entry.date.getTime())) return false;
    if (formatSeattleIsoDate(entry.date) !== todayKey) return false;
    const minutes = getOpenMicSearchStartMinutes(entry.mic);
    return minutes === null || minutes > seattleNow.minutesSinceMidnight;
  });
  if (stillToComeToday) return null;

  const nextResult = entries
    .filter((entry) => entry.date instanceof Date && !Number.isNaN(entry.date.getTime())
      && formatSeattleIsoDate(entry.date) > todayKey)
    .sort((a, b) => a.date.getTime() - b.date.getTime())[0];
  if (!nextResult) return null;

  if (matchedMics.some((mic) => !Number.isFinite(mic.latitude) || !Number.isFinite(mic.longitude))) {
    return null;
  }
  const origin = {
    latitude: matchedMics.reduce((sum, mic) => sum + mic.latitude, 0) / matchedMics.length,
    longitude: matchedMics.reduce((sum, mic) => sum + mic.longitude, 0) / matchedMics.length
  };

  const nextSeattle = getSeattleNow(nextResult.date);
  const daysUntilNext = Math.round((Date.UTC(nextSeattle.year, nextSeattle.month - 1, nextSeattle.dayOfMonth)
    - Date.UTC(seattleNow.year, seattleNow.month - 1, seattleNow.dayOfMonth)) / 86400000);
  if (!(daysUntilNext > 0)) return null;

  const timeValue = (mic) => getOpenMicSearchStartMinutes(mic) ?? 9999;
  for (let offset = 0; offset < daysUntilNext; offset += 1) {
    const date = new Date(Date.UTC(seattleNow.year, seattleNow.month - 1, seattleNow.dayOfMonth + offset, 20));
    const dateParts = getSeattleNow(date);
    const candidates = allMics
      .filter((mic) => mic && !matchedIds.has(mic.id))
      .filter((mic) => Number.isFinite(mic.latitude) && Number.isFinite(mic.longitude))
      .filter((mic) => openMicOccursOnSeattleDate(mic, dateParts))
      .map((mic) => ({
        mic,
        distanceMiles: calculateHaversineMiles(origin.latitude, origin.longitude, mic.latitude, mic.longitude)
      }))
      .filter((candidate) => candidate.distanceMiles <= 15)
      .filter((candidate) => offset !== 0
        || timeValue(candidate.mic) === 9999
        || timeValue(candidate.mic) > seattleNow.minutesSinceMidnight);
    if (candidates.length === 0) continue;

    const results = candidates
      .sort((a, b) => a.distanceMiles - b.distanceMiles
        || timeValue(a.mic) - timeValue(b.mic)
        || a.mic.name.localeCompare(b.mic.name))
      .slice(0, 3)
      .sort((a, b) => timeValue(a.mic) - timeValue(b.mic)
        || a.distanceMiles - b.distanceMiles
        || a.mic.name.localeCompare(b.mic.name));
    return {
      date,
      dateKey: formatSeattleIsoDate(date),
      dayName: dateParts.dayName,
      nextDate: nextResult.date,
      nextDayName: nextSeattle.dayName,
      origin,
      results
    };
  }
  return null;
}

function buildOpenMicDirectionsUrl(mic) {
  const destination = String(mic.address || mic.venue || mic.name || '').trim();
  return destination
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`
    : '';
}

// A real .ics for the occurrence, with floating Seattle wall-clock times so
// the event lands on the right date in the reader's own calendar.
function buildOpenMicCalendarFile(mic, date) {
  const parts = getSeattleNow(date);
  const pad = (value) => String(value).padStart(2, '0');
  const dateKey = `${parts.year}${pad(parts.month)}${pad(parts.dayOfMonth)}`;
  const startMinutes = mic.startMinutes ?? mic.signupMinutes;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//StageTime PNW//Open Mic//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${Date.now()}-${escapeIcsText(mic.id || mic.name)}@stagetimepnw`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
    `SUMMARY:${escapeIcsText(mic.name)}`,
    `LOCATION:${escapeIcsText(mic.address || mic.venue || '')}`,
    `DESCRIPTION:${escapeIcsText([buildOpenMicTimeLabel(mic), mic.signupDetails, mic.notes].filter(Boolean).join('\n'))}`
  ];
  if (Number.isFinite(startMinutes)) {
    const startDate = new Date(Date.UTC(
      parts.year,
      parts.month - 1,
      parts.dayOfMonth,
      Math.floor(startMinutes / 60),
      startMinutes % 60
    ));
    lines.push(`DTSTART;TZID=America/Los_Angeles:${formatIcsFloatingDate(startDate)}`);
    if (Number.isFinite(mic.endMinutes)) {
      const dayOffset = mic.endMinutes <= startMinutes ? 1 : 0;
      const endDate = new Date(Date.UTC(
        parts.year,
        parts.month - 1,
        parts.dayOfMonth + dayOffset,
        Math.floor(mic.endMinutes / 60),
        mic.endMinutes % 60
      ));
      lines.push(`DTEND;TZID=America/Los_Angeles:${formatIcsFloatingDate(endDate)}`);
    }
  } else {
    const nextParts = getSeattleNow(new Date(Date.UTC(parts.year, parts.month - 1, parts.dayOfMonth + 1, 20)));
    lines.push(`DTSTART;VALUE=DATE:${dateKey}`);
    lines.push(`DTEND;VALUE=DATE:${nextParts.year}${pad(nextParts.month)}${pad(nextParts.dayOfMonth)}`);
  }
  lines.push('END:VEVENT', 'END:VCALENDAR');
  return lines.join('\r\n');
}

function downloadOpenMicCalendar(mic, date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return;
  const ics = buildOpenMicCalendarFile(mic, date);
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const slug = String(mic.name || mic.id || 'open-mic')
    .replace(/[^a-z0-9-]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `open-mic-${slug || 'show'}-${formatSeattleIsoDate(date)}.ics`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function createOpenMicSearchDirectionsLink(mic) {
  const url = buildOpenMicDirectionsUrl(mic);
  if (!url) return null;
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.className = 'open-mic-search-directions';
  link.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg><span>Directions</span>';
  return link;
}

function createOpenMicSearchCalendarButton(mic, date, className = 'open-mic-search-calendar') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 11h18"/><path d="M12 15v4M10 17h4"/></svg>';
  if (date instanceof Date && !Number.isNaN(date.getTime())) {
    button.setAttribute('aria-label', `Add ${mic.name} to calendar`);
    button.title = 'Add to calendar';
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      downloadOpenMicCalendar(mic, date);
    });
  } else {
    button.disabled = true;
    button.setAttribute('aria-label', 'Date not posted yet, cannot add to calendar');
    button.title = 'Date not posted yet';
  }
  return button;
}

function buildOpenMicSearchMetaLine(mic, date) {
  const parts = [date ? formatOpenMicSearchShortDate(date) : 'Date not posted'];
  [mic.micType, mic.price, mic.ageRequirement].filter(Boolean).forEach((value) => parts.push(value));
  return parts.join(' · ');
}

function renderOpenMicSearchStatusChips(mic, entry, seattleNow, now = null) {
  const chips = [];
  const entryDate = entry.date instanceof Date && !Number.isNaN(entry.date.getTime()) ? entry.date : null;
  const entryHoliday = entryDate ? getOpenMicHoliday(entryDate) : null;
  const holidayStatus = entryHoliday ? getOpenMicHolidayStatus(mic, entryDate) : null;
  const todayHoliday = getOpenMicHoliday(now);
  if (openMicSearchWasSkippedToday(mic, seattleNow)) {
    chips.push({
      label: todayHoliday ? `Off for ${todayHoliday.name}` : 'Skipped today',
      tone: 'danger'
    });
  } else if (holidayStatus === 'off') {
    chips.push({ label: `Off for ${entryHoliday.name}`, tone: 'danger' });
  } else if (holidayStatus === 'confirmed') {
    chips.push({ label: '✓ Confirmed on', tone: 'confirmed' });
  } else if (holidayStatus === 'unconfirmed') {
    chips.push({ label: 'Not confirmed', tone: 'warn' });
  } else if (!entry.date) {
    chips.push({ label: 'Schedule not posted yet', tone: 'warn' });
  }
  const feature = getOpenMicFeature(mic, entry.date instanceof Date ? entry.date : null);
  if (feature) chips.push({ label: `Featuring ${feature}`, tone: 'feature' });
  if (chips.length === 0) return null;

  const wrap = document.createElement('span');
  wrap.className = 'open-mic-search-status';
  chips.forEach(({ label, tone }) => {
    const chip = document.createElement('span');
    chip.className = `open-mic-search-status__chip open-mic-search-status__chip--${tone}`;
    chip.textContent = label;
    wrap.append(chip);
  });
  return wrap;
}

function renderOpenMicSearchTravelBadge(mic) {
  const travelEstimate = getOpenMicTravelEstimate(mic);
  if (!travelEstimate) return null;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'trip-intel-trigger open-mic-search-travel mt-0 inline-flex flex-wrap items-center gap-x-2 gap-y-1.5 rounded-full border border-emerald-800/70 bg-zinc-950 px-3 py-2 text-xs shadow-[0_0_10px_rgba(34,197,94,0.1)] sm:flex-nowrap';
  button.setAttribute('aria-label', `Open trip and venue information for ${mic.venue || mic.name}`);
  const traffic = getTripTrafficCondition(travelEstimate.driveMinutes);
  button.innerHTML = `
    <span class="trip-intel-live-dot" aria-hidden="true"></span>
    <span class="font-bold text-white">${travelEstimate.distanceMiles.toFixed(1)} mi</span>
    <span class="trip-intel-pill-separator" aria-hidden="true">•</span>
    <span class="whitespace-nowrap text-zinc-200">🚗 ${travelEstimate.driveMinutes} min (<span class="font-bold ${traffic.className}">${traffic.label}</span>)</span>
    <span class="trip-intel-pill-separator" aria-hidden="true">•</span>
    <span data-trip-pill-weather class="whitespace-nowrap font-semibold text-zinc-200" aria-label="Loading live weather">🌡️ --°F</span>
    <span class="hidden text-zinc-600 sm:inline" aria-hidden="true">|</span>
    <span class="trip-intel-pill-cta">🚗 Directions & Transit <span class="trip-intel-pill-arrow" aria-hidden="true">↗</span></span>
  `;
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    openTripIntelModal(mic, travelEstimate, button);
  });
  hydrateTripIntelPillWeather(mic, button.querySelector('[data-trip-pill-weather]'));
  return button;
}

function renderOpenMicSearchDetails(mic, date, { includePrimaryActions = true } = {}) {
  const validDate = date instanceof Date && !Number.isNaN(date.getTime()) ? date : null;
  const holiday = validDate ? getOpenMicHoliday(validDate) : null;
  const holidayStatus = holiday ? getOpenMicHolidayStatus(mic, validDate) : null;
  const details = document.createElement('div');
  details.className = 'open-mic-search-details';

  const time = document.createElement('p');
  time.className = 'open-mic-search-details__time';
  time.textContent = buildOpenMicTimeLabel(mic);
  details.append(time);

  const nextNote = buildNextOpenMicNote(
    mic,
    validDate,
    'Next open mic:',
    'open-mic-search-details__line'
  );
  if (nextNote) details.append(nextNote);

  const signupLabel = formatMinutesToClock(mic.signupMinutes);
  if (signupLabel) {
    const signup = document.createElement('p');
    signup.className = 'open-mic-search-details__line';
    signup.textContent = `Sign-up ${signupLabel}`;
    details.append(signup);
  }

  if (mic.recurrenceText) {
    const recurrence = document.createElement('p');
    recurrence.className = 'open-mic-search-details__recurrence';
    recurrence.textContent = mic.recurrenceText;
    details.append(recurrence);
  }

  const venueIsRedundant = mic.venue && mic.name.toLowerCase().includes(mic.venue.toLowerCase());
  if (mic.venue && !venueIsRedundant) {
    const venue = document.createElement('p');
    venue.className = 'open-mic-search-details__venue';
    venue.textContent = mic.venue;
    details.append(venue);
  }

  if (mic.micType || mic.price || mic.ageRequirement) {
    const meta = document.createElement('div');
    meta.className = 'open-mic-search-detail-meta';
    [mic.micType, mic.price, mic.ageRequirement].filter(Boolean).forEach((value) => {
      const chip = document.createElement('span');
      chip.className = 'open-mic-search-detail-chip';
      chip.textContent = value;
      meta.append(chip);
    });
    details.append(meta);
  }

  if (validDate && mic.recurrence && mic.recurrence.type !== 'weekly'
    && (!holiday || holidayStatus === 'confirmed')) {
    const confirmed = document.createElement('p');
    confirmed.className = 'open-mic-search-details__confirmed';
    confirmed.textContent = '✓ Happening on this date';
    details.append(confirmed);
  }

  if (holiday && holidayStatus) {
    const holidayLine = document.createElement('p');
    holidayLine.className = `open-mic-search-details__holiday open-mic-search-details__holiday--${holidayStatus}`;
    if (holidayStatus === 'confirmed') {
      const confirmation = mic.holidayConfirmed?.[formatSeattleIsoDate(validDate)];
      const checkedLabel = formatCheckedAtDate(confirmation?.confirmedOn);
      const confirmationLabel = confirmation?.source === 'venue-post'
        ? 'Venue posted it · checked'
        : 'Host confirmed';
      holidayLine.textContent = checkedLabel
        ? `✓ Confirmed on · ${confirmationLabel} ${checkedLabel}`
        : '✓ Confirmed on';
    } else if (holidayStatus === 'off') {
      holidayLine.textContent = `Off for ${holiday.name}`;
    } else {
      holidayLine.textContent = 'Not confirmed · Ask before you go';
      const contactHref = String(mic.contact || '');
      if (/^https?:\/\//i.test(contactHref)) {
        const link = document.createElement('a');
        link.href = contactHref;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'open-mic-holiday-note__link';
        link.textContent = 'Message host';
        holidayLine.append(document.createTextNode(' · '), link);
      } else if (/^tel:/i.test(contactHref)) {
        const link = document.createElement('a');
        link.href = contactHref;
        link.className = 'open-mic-holiday-note__link';
        link.textContent = 'Call host';
        holidayLine.append(document.createTextNode(' · '), link);
      }
    }
    details.append(holidayLine);
  }

  if (mic.address) {
    const address = document.createElement('p');
    address.className = 'open-mic-search-details__address';
    address.textContent = mic.address;
    details.append(address);
  }

  if (mic.notes) {
    const notes = document.createElement('div');
    notes.className = 'open-mic-search-details__notes';
    const notesLabel = document.createElement('span');
    notesLabel.className = 'open-mic-search-details__notes-label';
    notesLabel.textContent = 'Details & Rules';
    const notesText = document.createElement('p');
    notesText.textContent = mic.notes;
    notes.append(notesLabel, notesText);
    details.append(notes);
  }

  const host = getOpenMicHost(mic, validDate);
  const feature = getOpenMicFeature(mic, validDate);
  if (host || feature || mic.wheelchairAccessible) {
    const facts = document.createElement('div');
    facts.className = 'open-mic-search-details__facts';
    if (host) {
      const line = document.createElement('p');
      line.textContent = `Host: ${host}`;
      facts.append(line);
    }
    if (feature) {
      const line = document.createElement('p');
      line.className = 'open-mic-search-details__feature';
      line.textContent = `Featuring: ${feature}`;
      facts.append(line);
    }
    if (mic.wheelchairAccessible) {
      const line = document.createElement('p');
      line.textContent = 'Wheelchair accessible';
      facts.append(line);
    }
    details.append(facts);
  }

  if (includePrimaryActions) {
    const primary = document.createElement('div');
    primary.className = 'open-mic-search-actions';
    const directions = createOpenMicSearchDirectionsLink(mic);
    if (directions) primary.append(directions);
    primary.append(createOpenMicSearchCalendarButton(mic, validDate, 'open-mic-search-round open-mic-search-calendar'));
    details.append(primary);
  }

  const actions = document.createElement('div');
  actions.className = 'open-mic-search-detail-actions';

  if (mic.website) {
    const website = document.createElement('a');
    website.href = mic.website;
    website.target = '_blank';
    website.rel = 'noopener noreferrer';
    website.className = MIC_ACTION_BUTTON_CLASS;
    setMicActionContent(
      website,
      mic.signupType === 'online' ? 'Online Signup' : 'Website / Signup',
      { trailing: MIC_ACTION_MARK_EXTERNAL }
    );
    actions.append(website);
  }

  if (mic.signupDetails) {
    const signupDetailsButton = document.createElement('button');
    signupDetailsButton.type = 'button';
    signupDetailsButton.setAttribute('aria-haspopup', 'dialog');
    signupDetailsButton.setAttribute('aria-controls', 'signupDetailsModal');
    signupDetailsButton.className = MIC_ACTION_BUTTON_CLASS;
    setMicActionContent(signupDetailsButton, 'Signup details', { leading: MIC_ACTION_MARK_MODAL });
    signupDetailsButton.addEventListener('click', (event) => {
      event.stopPropagation();
      openSignupDetailsModal(mic, signupDetailsButton);
    });
    actions.append(signupDetailsButton);
  }

  if (mic.listUrl) {
    const listLink = document.createElement('a');
    listLink.href = mic.listUrl;
    listLink.target = '_blank';
    listLink.rel = 'noopener noreferrer';
    listLink.className = MIC_ACTION_BUTTON_CLASS;
    setMicActionContent(listLink, buildOpenMicListButtonLabel(mic.listLabel), {
      trailing: MIC_ACTION_MARK_EXTERNAL
    });
    actions.append(listLink);
  }

  if (mic.contact) {
    const contactLink = document.createElement('a');
    contactLink.href = mic.contact;
    if (mic.contactIsLink) {
      contactLink.target = '_blank';
      contactLink.rel = 'noopener noreferrer';
    }
    contactLink.className = MIC_ACTION_BUTTON_CLASS;
    setMicActionContent(contactLink, mic.contactLabel, mic.contactIsLink
      ? { trailing: MIC_ACTION_MARK_EXTERNAL }
      : { leading: MIC_ACTION_MARK_PHONE });
    actions.append(contactLink);
  }

  const reportButton = document.createElement('button');
  reportButton.type = 'button';
  reportButton.className = 'open-mic-search-report';
  reportButton.textContent = 'Report a change';
  reportButton.setAttribute('aria-label', `Report a change to ${mic.name}`);
  reportButton.addEventListener('click', (event) => {
    event.stopPropagation();
    openReportForMic(mic, validDate ? formatSeattleIsoDate(validDate) : formatSeattleIsoDate(new Date()));
  });
  actions.append(reportButton);
  details.append(actions);

  const travelBadge = renderOpenMicSearchTravelBadge(mic);
  if (travelBadge) details.append(travelBadge);

  const checkedAt = normalizeDateKey(mic.recurrence?.checkedAt);
  if (checkedAt) {
    const checkedNote = document.createElement('p');
    checkedNote.className = 'open-mic-search-details__checked';
    checkedNote.textContent = `Checked against the venue calendar on ${formatCheckedAtDate(checkedAt)}`;
    details.append(checkedNote);
  }

  return details;
}

function renderOpenMicSearchShareButton(title) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'open-mic-search-share';
  button.setAttribute('aria-label', 'Share this search');
  button.title = 'Share this search';
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v14"/></svg>';

  let feedbackTimer = null;
  const showFeedback = (message) => {
    button.dataset.feedback = message;
    button.classList.add('is-showing-feedback');
    window.clearTimeout(feedbackTimer);
    feedbackTimer = window.setTimeout(() => {
      button.classList.remove('is-showing-feedback');
      button.removeAttribute('data-feedback');
    }, 2000);
  };

  button.addEventListener('click', async () => {
    const url = window.location.href;
    const shareTitle = title === 'Search results' ? 'Open mics on StageTime PNW' : `${title} open mics on StageTime PNW`;
    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, url });
      } catch (err) {
        if (err.name !== 'AbortError') console.error('Unable to share the search:', err);
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      showFeedback('Link copied');
    } catch (err) {
      console.error('Unable to copy the search link:', err);
      showFeedback('Could not copy the link');
    }
  });
  return button;
}

function renderOpenMicSearchResultRow(entry, { highlightId = null, now = new Date(), scrollTarget = false, isNextUp = false } = {}) {
  const { mic, date } = entry;
  const validDate = date instanceof Date && !Number.isNaN(date.getTime()) ? date : null;
  const detailsId = `open-mic-details-${mic.id}`;
  const card = document.createElement('article');
  card.id = `open-mic-card-${mic.id}`;
  card.tabIndex = -1;
  card.className = 'open-mic-card open-mic-search-row';
  if (isNextUp) card.classList.add('open-mic-search-row--next');
  if (mic.id === highlightId) card.classList.add('open-mic-card--active');
  if (scrollTarget && validDate) card.dataset.openMicSearchDay = getSeattleNow(validDate).dayName;
  card.addEventListener('click', () => setActiveOpenMic(mic.id));

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'open-mic-search-row__button';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', detailsId);

  const time = document.createElement('span');
  time.className = 'open-mic-search-row__time';
  time.textContent = formatMinutesToClock(mic.startMinutes) || 'TBD';

  const body = document.createElement('span');
  body.className = 'open-mic-search-row__body';
  const name = document.createElement('span');
  name.className = 'open-mic-search-row__name';
  name.textContent = mic.name;
  const meta = document.createElement('span');
  meta.className = 'open-mic-search-row__meta';
  meta.textContent = [mic.micType, mic.price, mic.ageRequirement].filter(Boolean).join(' · ');
  const seattleNow = getSeattleNow(now);
  const city = getOpenMicCity(mic);
  const top = document.createElement('span');
  top.className = 'open-mic-search-row__top';
  if (city) {
    const travel = getOpenMicTravelEstimate(mic);
    top.append(createOpenMicCityLine(city, travel ? travel.distanceMiles : null, 'span'), time);
    body.append(top, name);
  } else {
    top.append(name, time);
    body.append(top);
  }
  const holiday = validDate ? getOpenMicHoliday(validDate) : null;
  const isOffForHoliday = holiday ? getOpenMicHolidayStatus(mic, validDate) === 'off' : false;
  if (entry.isToday && validDate && mic.startMinutes !== null && mic.startMinutes !== undefined
    && !isOffForHoliday && !openMicSearchWasSkippedToday(mic, seattleNow)) {
    const countdown = document.createElement('span');
    countdown.className = `open-mic-countdown${mic.startMinutes < seattleNow.minutesSinceMidnight ? ' open-mic-countdown--started' : ''}`;
    countdown.dataset.start = String(mic.startMinutes);
    countdown.dataset.day = seattleNow.dayName;
    countdown.textContent = formatOpenMicCountdown(mic.startMinutes, seattleNow.minutesSinceMidnight);
    body.append(countdown);
  }
  const street = getOpenMicStreet(mic.address, city);
  if (street) {
    const streetLine = document.createElement('span');
    streetLine.className = 'open-mic-search-row__street';
    streetLine.textContent = street;
    body.append(streetLine);
  }
  body.append(meta);
  const status = renderOpenMicSearchStatusChips(mic, entry, seattleNow, now);
  if (status) body.append(status);

  const chevron = document.createElement('span');
  chevron.className = 'open-mic-search-chevron';
  chevron.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';

  toggle.append(body, chevron);
  card.append(toggle);

  const details = renderOpenMicSearchDetails(mic, validDate, { includePrimaryActions: true });
  details.id = detailsId;
  details.hidden = true;
  card.append(details);

  toggle.addEventListener('click', (event) => {
    event.stopPropagation();
    const willOpen = details.hidden;
    details.hidden = !willOpen;
    toggle.setAttribute('aria-expanded', String(willOpen));
    toggle.classList.toggle('is-open', willOpen);
    setActiveOpenMic(mic.id);
  });

  return card;
}

function renderOpenMicSearchNearby(nearby) {
  const section = document.createElement('section');
  section.className = 'open-mic-search-nearby';
  section.setAttribute('aria-labelledby', 'openMicSearchNearbyTitle');

  const heading = document.createElement('h2');
  heading.id = 'openMicSearchNearbyTitle';
  heading.className = 'open-mic-search-nearby__heading';
  heading.textContent = `Can't wait until ${nearby.nextDayName}?`;

  const sub = document.createElement('p');
  sub.className = 'open-mic-search-nearby__sub';
  sub.textContent = `Nearby on ${formatOpenMicSearchShortDate(nearby.date)}`;
  section.append(heading, sub);

  nearby.results.forEach(({ mic, distanceMiles }) => {
    const detailsId = `open-mic-nearby-details-${mic.id}`;
    const card = document.createElement('article');
    card.className = 'open-mic-nearby-row';

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'open-mic-nearby-row__button';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', detailsId);

    const time = document.createElement('span');
    time.className = 'open-mic-nearby-row__time';
    time.textContent = formatMinutesToClock(mic.startMinutes) || 'TBD';

    const body = document.createElement('span');
    body.className = 'open-mic-nearby-row__body';
    const name = document.createElement('span');
    name.className = 'open-mic-nearby-row__name';
    name.textContent = mic.name;
    const city = getOpenMicCity(mic);
    const top = document.createElement('span');
    top.className = 'open-mic-nearby-row__top';
    if (city) {
      top.append(createOpenMicCityLine(city, null, 'span'), time);
      body.append(top, name);
    } else {
      const area = document.createElement('span');
      area.className = 'open-mic-nearby-row__area';
      area.textContent = mic.venue || mic.address || 'Area not listed';
      top.append(name, time);
      body.append(top, area);
    }

    const distance = document.createElement('span');
    distance.className = 'open-mic-nearby-row__distance';
    distance.textContent = `${Math.round(distanceMiles)} mi`;
    body.append(distance);

    const chevron = document.createElement('span');
    chevron.className = 'open-mic-search-chevron';
    chevron.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';

    toggle.append(body, chevron);
    card.append(toggle);

    const details = renderOpenMicSearchDetails(mic, nearby.date, { includePrimaryActions: true });
    details.id = detailsId;
    details.hidden = true;
    card.append(details);

    toggle.addEventListener('click', () => {
      const willOpen = details.hidden;
      details.hidden = !willOpen;
      toggle.setAttribute('aria-expanded', String(willOpen));
      toggle.classList.toggle('is-open', willOpen);
    });

    section.append(card);
  });

  return section;
}

// Ordered parts for the city/venue search count line, which reads as two
// lines: the count sentence and the day pills. `count` is the number of matching
// mics and `dayNames` are the distinct result days in display order.
// Parts: { type: 'count', text } is the span.open-mic-search-count text,
// { type: 'day', name, commaAfter } is a jump pill (with a comma attached
// when commaAfter), { type: 'separator', text } is a
// span.open-mic-search-day-sep, and { type: 'space' } is a literal space.
function buildOpenMicSearchCountSentence(count, dayNames, cityName) {
  const names = Array.isArray(dayNames) ? dayNames.filter(Boolean) : [];
  const noun = count === 1 ? 'open mic' : 'open mics';
  const citySuffix = cityName ? ` in ${cityName}` : '';
  if (count === 0) {
    const text = cityName ? `0 ${noun} found${citySuffix}` : `0 ${noun}`;
    return [{ type: 'count', text }];
  }
  const found = `${count} ${noun} found${citySuffix}`;
  if (names.length === 0) return [{ type: 'count', text: found }];
  
  const parts = [{ type: 'count', text: found }];
  parts.push({ type: 'space' });
  parts.push({ type: 'separator', text: 'Happening' });
  
  if (names.length === 1) {
    parts.push({ type: 'space' });
    parts.push({ type: 'day', name: names[0], commaAfter: false });
  } else if (names.length === 2) {
    parts.push({ type: 'space' });
    parts.push({ type: 'day', name: names[0], commaAfter: false });
    parts.push({ type: 'space' });
    parts.push({ type: 'separator', text: 'and' });
    parts.push({ type: 'space' });
    parts.push({ type: 'day', name: names[1], commaAfter: false });
  } else if (names.length === 3) {
    parts.push({ type: 'space' });
    parts.push({ type: 'day', name: names[0], commaAfter: true });
    parts.push({ type: 'space' });
    parts.push({ type: 'day', name: names[1], commaAfter: false });
    parts.push({ type: 'space' });
    parts.push({ type: 'separator', text: 'and' });
    parts.push({ type: 'space' });
    parts.push({ type: 'day', name: names[2], commaAfter: false });
  } else {
    names.forEach((name) => {
      parts.push({ type: 'space' });
      parts.push({ type: 'day', name, commaAfter: false });
    });
  }
  return parts;
}

function renderOpenMicSearchResults(allMics, now) {
  const rawQuery = openMicSearchQuery.trim();
  clearTimeout(openMicSearchMissTimer);
  const seattleNow = getSeattleNow(now);
  const today = getNextSeattleWeekdayDate(seattleNow.dayName, now).date;
  const { nextMic } = selectOpenMicsForSeattleDate(allMics, now, true);
  lastRenderedOpenMicNextId = nextMic ? nextMic.id : null;
  activeOpenMicId = null;
  openMicMapSection.classList.add('openmicmap-search-mode');
  if (openMicSearchShareSlot) openMicSearchShareSlot.replaceChildren();
  const tonightSummary = openMicTonightNext.closest('dl');
  if (tonightSummary) tonightSummary.hidden = true;

  const buildEntries = (mics, weekday = '') => mics
    .map((mic) => {
      const occursToday = openMicOccursOnSeattleDate(mic, seattleNow);
      const nextDate = occursToday ? today : getNextOpenMicOccurrenceDate(mic, now);
      const moveToWeekday = Boolean(weekday && weekday !== seattleNow.dayName && mic.days && mic.days[weekday]
        && nextDate && getSeattleNow(nextDate).dayName !== weekday);
      const isToday = occursToday && !moveToWeekday;
      const date = moveToWeekday ? getNextSeattleWeekdayDate(weekday, now).date : nextDate;
      return {
        mic,
        isToday,
        date,
        dayName: date ? getSeattleNow(date).dayName : '',
        dateLabel: date ? formatUpcomingOpenMicDate(date) : ''
      };
    })
    .sort((a, b) => {
      const timeA = a.date ? a.date.getTime() : Number.POSITIVE_INFINITY;
      const timeB = b.date ? b.date.getTime() : Number.POSITIVE_INFINITY;
      if (timeA !== timeB) return timeA - timeB;
      if (userOpenMicLocation) {
        const distA = getOpenMicTravelEstimate(a.mic)?.distanceMiles ?? Infinity;
        const distB = getOpenMicTravelEstimate(b.mic)?.distanceMiles ?? Infinity;
        if (distA !== distB) return distA - distB;
      }
      const startA = a.mic.startMinutes ?? a.mic.signupMinutes ?? 9999;
      const startB = b.mic.startMinutes ?? b.mic.signupMinutes ?? 9999;
      if (startA !== startB) return startA - startB;
      return a.mic.name.localeCompare(b.mic.name);
    });

  const tomorrowName = OPEN_MIC_CALENDAR_DAYS[(OPEN_MIC_CALENDAR_DAYS.indexOf(seattleNow.dayName) + 1) % 7];
  const tomorrowLabel = formatUpcomingOpenMicDate(getNextSeattleWeekdayDate(tomorrowName, now).date);
  const plan = planOpenMicSearch(allMics, rawQuery, buildEntries, tomorrowLabel);
  const query = plan.query;
  const entries = plan.entries;
  const matches = entries.map(({ mic }) => mic);
  const dayLabel = plan.day === 'today' ? 'Today' : plan.day === 'tomorrow' ? 'Tomorrow' : plan.day;
  const highlightId = pickOpenMicSearchHighlightId(entries, seattleNow.minutesSinceMidnight);
  activeOpenMicId = highlightId;

  const cityTitle = getOpenMicSearchTitle(matches, query);
  const title = dayLabel && cityTitle === 'Search results' && !compactOpenMicSearchText(query) ? dayLabel : cityTitle;
  openMicMapDayLabel.textContent = title;
  openMicMapDateLabel.replaceChildren();
  openMicLocationStatus.classList.add('text-left');

  const dayNamesInOrder = [];
  entries.forEach(({ date }) => {
    if (!date) return;
    const dayName = getSeattleNow(date).dayName;
    if (!dayNamesInOrder.includes(dayName)) dayNamesInOrder.push(dayName);
  });
  const searchCity = cityTitle === 'Search results' ? '' : cityTitle;
  const count = document.createElement('span');
  count.className = 'open-mic-search-count';
  count.textContent = buildOpenMicSearchCountSentence(matches.length, [], searchCity)[0].text;
  openMicMapDateLabel.append(count);

  openMicTonightTitle.textContent = title === 'Search results' ? title : `${title}'s Mics`;
  if (openMicMapEyebrow) openMicMapEyebrow.textContent = 'Open Mic Search';
  if (openMicTonightEyebrow) openMicTonightEyebrow.textContent = 'Search';
  updateOpenMicDaySelector('');
  renderOpenMicTonightPanel(entries.map(({ mic }) => mic), null, null);
  refreshOpenMicActiveHighlight();

  const daysWithResults = new Set(dayNamesInOrder);
  openMicDayButtons.forEach((button) => {
    button.classList.toggle('opacity-40', !daysWithResults.has(button.dataset.openMicDay));
  });

  if (openMicSearchShareSlot) {
    openMicSearchShareSlot.replaceChildren(renderOpenMicSearchShareButton(title));
  }

  if (entries.length === 0) {
    scheduleOpenMicSearchMissLog(rawQuery);
    const help = document.createElement('div');
    help.className = 'rounded-xl border border-zinc-800 bg-zinc-900/45 p-4';
    const message = document.createElement('p');
    message.className = 'text-base font-bold text-zinc-100';
    message.textContent = `No open mics listed for “${query}” yet.`;
    const submit = document.createElement('button');
    submit.type = 'button';
    submit.className = 'mt-2 text-left text-sm font-bold text-[#00C805] underline underline-offset-2 hover:text-[#00E006]';
    submit.textContent = 'Know one we are missing? Submit your open mic';
    submit.addEventListener('click', () => showAddMicView());
    help.append(message, submit);
    openMicMapList.append(help);
    return;
  }

  const holidayEntry = entries.find(({ date }) => getOpenMicHoliday(date));
  if (holidayEntry) {
    const holiday = getOpenMicHoliday(holidayEntry.date);
    const banner = buildOpenMicHolidayBanner(holiday, holidayEntry.date, now);
    if (banner) openMicMapList.append(banner);
  }

  const renderedDayNames = new Set();
  let previousHeadingKey = '';
  entries.forEach((entry, index) => {
    let scrollTarget = false;
    if (entry.date) {
      const dayName = getSeattleNow(entry.date).dayName;
      if (!renderedDayNames.has(dayName)) {
        renderedDayNames.add(dayName);
        scrollTarget = true;
      }
    }
    const heading = buildOpenMicSearchDayHeading(entry.date, now);
    const headingKey = `${heading.day}|${heading.detail}`;
    if (headingKey !== previousHeadingKey) {
      previousHeadingKey = headingKey;
      openMicMapList.append(renderOpenMicSearchDayHeading(heading));
    }
    const options = { highlightId, now, scrollTarget, isNextUp: index === 0 };
    openMicMapList.append(renderOpenMicSearchResultRow(entry, options));
  });

  // A day-only query has no place to measure from, so it gets the results only.
  if (compactOpenMicSearchText(plan.query)) {
    const nearby = pickOpenMicSearchNearby(allMics, entries, now);
    if (nearby) openMicMapList.append(renderOpenMicSearchNearby(nearby));
  }
}

function filterOpenMicsByType(mics, selectedType) {
  if (selectedType === 'all') return mics;
  return mics.filter((mic) => classifyOpenMicCategory(mic.micType) === selectedType);
}

function openMicOccursOnSeattleDate(mic, seattleNow, { ignoreSkipDates = false, ignoreConfirmedThrough = false } = {}) {
  const recurrence = mic.recurrence;
  const dateKey = `${seattleNow.year}-${String(seattleNow.month).padStart(2, '0')}-${String(seattleNow.dayOfMonth).padStart(2, '0')}`;

  // A per-date skip beats every kind of recurrence, including a one-off date.
  if (!ignoreSkipDates && recurrence && Array.isArray(recurrence.skipDates) && recurrence.skipDates.includes(dateKey)) {
    return false;
  }

  // Past confirmedThrough the venue has not posted its calendar, so those
  // dates are not confirmed and the mic is not treated as occurring. Checked
  // inline because the vm-based tests load this function on its own.
  const confirmedThrough = recurrence && typeof recurrence.confirmedThrough === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(recurrence.confirmedThrough.trim())
    ? recurrence.confirmedThrough.trim()
    : null;
  if (!ignoreConfirmedThrough && confirmedThrough && dateKey > confirmedThrough) return false;

  if (!recurrence) return Boolean(mic.days[seattleNow.dayName]);

  const startDate = String(recurrence.startDate || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(startDate) && dateKey < startDate) return false;

  if (Array.isArray(recurrence.additionalDates) && recurrence.additionalDates.includes(dateKey)) {
    return true;
  }

  const recurrenceWeekdayMatches = String(recurrence.weekday || '').toLowerCase()
    === seattleNow.dayName.toLowerCase();

  // Weekly mics can run on more than one day. Honor every enabled day flag,
  // while retaining recurrence.weekday as a fallback for older records.
  if (recurrence.type === 'weekly') {
    return Boolean(mic.days[seattleNow.dayName]) || recurrenceWeekdayMatches;
  }

  if (!recurrenceWeekdayMatches) return false;

  const occurrence = getWeekdayOccurrenceInMonth(seattleNow.dayOfMonth);
  const daysInMonth = new Date(Date.UTC(seattleNow.year, seattleNow.month, 0)).getUTCDate();
  const isLastWeekdayOfMonth = seattleNow.dayOfMonth + 7 > daysInMonth;

  switch (recurrence.type) {
    case 'monthly-nth-weekday':
      return Number(recurrence.nth) === -1
        ? isLastWeekdayOfMonth
        : occurrence === Number(recurrence.nth);
    case 'monthly-multiple-nth-weekdays':
      return Array.isArray(recurrence.nth)
        && recurrence.nth.some((nth) => (
          Number(nth) === -1 ? isLastWeekdayOfMonth : occurrence === Number(nth)
        ));
    case 'monthly-last-weekday':
      return isLastWeekdayOfMonth;
    case 'monthly-first-and-last-weekday':
      return occurrence === 1 || isLastWeekdayOfMonth;
    case 'biweekly':
    case 'bi-weekly':
    case 'every-other-week': {
      const anchorStr = recurrence.anchorDate || recurrence.startDate || mic.anchorDate;
      if (!anchorStr) return false;
      const parts = anchorStr.split('-').map(Number);
      if (parts.length < 3 || parts.some(isNaN)) return false;
      const anchorUtc = Date.UTC(parts[0], parts[1] - 1, parts[2]);
      const currentUtc = Date.UTC(seattleNow.year, seattleNow.month - 1, seattleNow.dayOfMonth);
      const diffDays = Math.round((currentUtc - anchorUtc) / (1000 * 60 * 60 * 24));
      const diffWeeks = Math.round(diffDays / 7);
      return (diffWeeks % 2 === 0);
    }
    default:
      return false;
  }
}

// Labels a mic's status on a holiday. It is null on a normal day, and also on
// a holiday the mic would not normally run anyway. Recurrence is checked with
// skipDates and confirmedThrough ignored, so a skipped holiday is "off" rather
// than invisible, and an unposted venue calendar is "unconfirmed" rather than
// a cancellation.
function getOpenMicHolidayStatus(mic, date) {
  const holiday = getOpenMicHoliday(date);
  if (!holiday || !mic || typeof mic !== 'object') return null;
  const seattleNow = getSeattleNow(date);
  const dateKey = `${seattleNow.year}-${String(seattleNow.month).padStart(2, '0')}-${String(seattleNow.dayOfMonth).padStart(2, '0')}`;
  if (!openMicOccursOnSeattleDate(mic, seattleNow, { ignoreSkipDates: true, ignoreConfirmedThrough: true })) {
    return null;
  }

  // A skip wins even when the host also marked the holiday confirmed.
  const skipDates = Array.isArray(mic.recurrence?.skipDates) ? mic.recurrence.skipDates : [];
  if (skipDates.includes(dateKey)) return 'off';

  const confirmed = mic.holidayConfirmed
    && typeof mic.holidayConfirmed === 'object'
    && !Array.isArray(mic.holidayConfirmed)
    ? mic.holidayConfirmed[dateKey]
    : null;
  if (confirmed && typeof confirmed === 'object' && !Array.isArray(confirmed)
    && typeof confirmed.confirmedOn === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(confirmed.confirmedOn.trim())
    && (confirmed.source === 'host' || confirmed.source === 'venue-post')) {
    return 'confirmed';
  }
  return 'unconfirmed';
}

// The warning above the list on a holiday. It is a plain element rather than a
// permanent slot in index.html so every render starts from a clean list.
function buildOpenMicHolidayBanner(holiday, date, now = new Date()) {
  if (!holiday || !(date instanceof Date) || Number.isNaN(date.getTime())) return null;
  const target = getSeattleNow(date);
  const today = getSeattleNow(now);
  const isToday = target.year === today.year
    && target.month === today.month
    && target.dayOfMonth === today.dayOfMonth;
  const banner = document.createElement('section');
  banner.className = 'open-mic-holiday-banner';
  banner.setAttribute('role', 'status');
  const title = document.createElement('p');
  title.className = 'open-mic-holiday-banner__title';
  title.textContent = isToday ? `Today is ${holiday.name}` : `${target.dayName} is ${holiday.name}`;
  const text = document.createElement('p');
  text.className = 'open-mic-holiday-banner__text';
  text.textContent = 'Many mics cancel. Check the label before you drive.';
  banner.append(title, text);
  return banner;
}

// A locked preview card is for a mic that normally runs on the selected day
// but does not on this date. Older records only carry recurrence.weekday; the
// day flags are the same ones openMicOccursOnSeattleDate reads.
function openMicIsPreviewCandidateForDate(mic, seattleDate) {
  if (!mic.showWhenInactive) return false;
  const recurrenceWeekdayMatches = String(mic.recurrence?.weekday || '').toLowerCase()
    === seattleDate.dayName.toLowerCase();
  const matchesSelectedDay = recurrenceWeekdayMatches || Boolean(mic.days?.[seattleDate.dayName]);
  return matchesSelectedDay && !openMicOccursOnSeattleDate(mic, seattleDate);
}

// A preview is unconfirmed when the mic normally runs that day but the venue
// has only posted its calendar through confirmedThrough. It is not a
// cancellation - there is simply no schedule to check yet.
function openMicIsUnconfirmedForDate(mic, seattleDate) {
  if (!openMicIsPreviewCandidateForDate(mic, seattleDate)) return false;
  const confirmedThrough = normalizeDateKey(mic.recurrence?.confirmedThrough);
  if (!confirmedThrough) return false;
  const dateKey = `${seattleDate.year}-${String(seattleDate.month).padStart(2, '0')}-${String(seattleDate.dayOfMonth).padStart(2, '0')}`;
  return dateKey > confirmedThrough;
}

function getNextOpenMicOccurrenceDate(mic, afterDate) {
  const start = getSeattleNow(afterDate);
  for (let daysAhead = 1; daysAhead <= 370; daysAhead += 1) {
    const candidate = new Date(Date.UTC(
      start.year,
      start.month - 1,
      start.dayOfMonth + daysAhead,
      20
    ));
    if (openMicOccursOnSeattleDate(mic, getSeattleNow(candidate))) return candidate;
  }
  return null;
}

// Venue-calendar mics ("select Tuesdays, posted monthly") skip dates, so say
// when the next one actually is. Counts strictly after afterDate and honors
// skipDates and confirmedThrough through getNextOpenMicOccurrenceDate.
function buildNextOpenMicNote(mic, afterDate, label, className) {
  const recurrence = mic.recurrence;
  if (!recurrence || !(recurrence.checkedAt || recurrence.confirmedThrough)) return null;
  const from = afterDate instanceof Date && !Number.isNaN(afterDate.getTime()) ? afterDate : new Date();
  const next = getNextOpenMicOccurrenceDate(mic, from);
  if (!next) return null;
  const note = document.createElement('p');
  note.className = className;
  note.textContent = `${label} ${formatUpcomingOpenMicDate(next)}`;
  return note;
}

function formatUpcomingOpenMicDate(date) {
  const { year, month, dayOfMonth, dayName } = getSeattleNow(date);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
  return `${dayName}, ${months[month - 1]} ${dayOfMonth} ${year}`;
}

// 'Tuesday, Dec 8' — the Seattle weekday and month/day, no year. Month names
// match formatUpcomingOpenMicDate (September is 'Sept').
function formatOpenMicShortDate(date) {
  const { month, dayOfMonth, dayName } = getSeattleNow(date);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
  return `${dayName}, ${months[month - 1]} ${dayOfMonth}`;
}

// The Seattle month/day ("Dec 3") used by the collapsed off-group pill. Month
// names match formatUpcomingOpenMicDate (September is 'Sept').
function formatOpenMicSeattleMonthDay(date) {
  const { month, dayOfMonth } = getSeattleNow(date);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
  return `${months[month - 1]} ${dayOfMonth}`;
}

// The collapsed off-group summary label. `isToday` reads "tonight" and names
// the Seattle weekday of `date`; otherwise the date is spelled out with
// formatOpenMicShortDate. `unconfirmedCount` widens the wording to "off or
// unconfirmed" when any entry is unconfirmed.
function buildOpenMicOffGroupLabel(count, unconfirmedCount, isToday, date) {
  const noun = count === 1 ? 'mic' : 'mics';
  const verb = count === 1 ? 'is' : 'are';
  const state = unconfirmedCount > 0 ? 'off or unconfirmed' : 'off';
  if (isToday) {
    const { dayName } = getSeattleNow(date);
    return `${count} ${dayName} ${noun} ${verb} ${state} tonight`;
  }
  return `${count} ${noun} ${verb} ${state} ${formatOpenMicShortDate(date)}`;
}

// The small amber pill on a collapsed off-group row. A holiday name wins, then
// the unconfirmed note, then the next date, then a fallback.
function buildOpenMicOffStatusText({ upcomingDate, isUnconfirmed, holidayName }) {
  const hasDate = upcomingDate instanceof Date && !Number.isNaN(upcomingDate.getTime());
  if (holidayName) {
    return hasDate
      ? `Off for ${holidayName} · Next ${formatOpenMicSeattleMonthDay(upcomingDate)}`
      : `Off for ${holidayName}`;
  }
  if (isUnconfirmed) return 'Schedule not posted yet';
  if (hasDate) return `Next ${formatOpenMicSeattleMonthDay(upcomingDate)}`;
  return 'Next date not posted';
}

// The day name for which the collapsed off-group is currently open (null =
// closed). Survives re-renders of the same selected day (type filter, Show
// Distance); a different day resets it to closed.
let openMicOffGroupOpenDayName = null;

// One collapsed group holding every mic that is NOT on for the selected date.
// `entries` are { mic, upcomingDate, isUnconfirmed, holidayName }. Each row is
// a native <details> that reveals the mic's existing full card on open.
function renderOpenMicOffGroup(entries, { isToday, selectedDate, now }) {
  const group = document.createElement('details');
  group.className = 'group/off mt-4 rounded-xl border border-dashed border-zinc-600 bg-zinc-900/40';
  if (openMicOffGroupOpenDayName === selectedOpenMicDayName) group.open = true;

  const unconfirmedCount = entries.filter((entry) => entry.isUnconfirmed).length;
  const summary = document.createElement('summary');
  summary.className = 'flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden';
  const label = document.createElement('span');
  label.className = 'min-w-0 text-sm font-bold text-zinc-300';
  label.textContent = buildOpenMicOffGroupLabel(entries.length, unconfirmedCount, isToday, selectedDate);
  const chevron = document.createElement('span');
  chevron.setAttribute('aria-hidden', 'true');
  chevron.className = 'shrink-0 text-zinc-500 transition-transform duration-200 group-open/off:rotate-180';
  chevron.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
  summary.append(label, chevron);
  group.append(summary);

  group.addEventListener('toggle', () => {
    openMicOffGroupOpenDayName = group.open ? selectedOpenMicDayName : null;
  });

  const sorted = [...entries].sort((a, b) => {
    const timeA = a.upcomingDate instanceof Date && !Number.isNaN(a.upcomingDate.getTime())
      ? a.upcomingDate.getTime()
      : Number.POSITIVE_INFINITY;
    const timeB = b.upcomingDate instanceof Date && !Number.isNaN(b.upcomingDate.getTime())
      ? b.upcomingDate.getTime()
      : Number.POSITIVE_INFINITY;
    if (timeA !== timeB) return timeA - timeB;
    return a.mic.name.localeCompare(b.mic.name);
  });

  const list = document.createElement('div');
  list.className = 'border-t border-zinc-800';
  sorted.forEach((entry, index) => {
    const row = document.createElement('details');
    row.className = index === 0 ? 'group/row' : 'group/row border-t border-zinc-800';

    const rowSummary = document.createElement('summary');
    rowSummary.className = 'flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 [&::-webkit-details-marker]:hidden';
    const nameWrap = document.createElement('span');
    nameWrap.className = 'min-w-0 flex-1';
    const name = document.createElement('span');
    name.className = 'block break-words text-sm font-semibold text-zinc-200';
    name.textContent = entry.mic.name;
    nameWrap.append(name);
    if (entry.mic.recurrenceText) {
      const recurrence = document.createElement('span');
      recurrence.className = 'block break-words text-[11px] text-zinc-500';
      recurrence.textContent = entry.mic.recurrenceText;
      nameWrap.append(recurrence);
    }
    const pill = document.createElement('span');
    pill.className = 'shrink-0 max-w-[45%] whitespace-normal break-words rounded-full border border-amber-400/70 bg-amber-500/15 px-2 py-0.5 text-right text-[11px] font-semibold text-amber-200';
    pill.textContent = buildOpenMicOffStatusText({
      upcomingDate: entry.upcomingDate,
      isUnconfirmed: entry.isUnconfirmed,
      holidayName: entry.holidayName
    });
    const rowChevron = document.createElement('span');
    rowChevron.setAttribute('aria-hidden', 'true');
    rowChevron.className = 'shrink-0 text-zinc-600 transition-transform duration-200 group-open/row:rotate-180';
    rowChevron.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
    rowSummary.append(nameWrap, pill, rowChevron);
    row.append(rowSummary);

    const body = document.createElement('div');
    body.className = 'px-4 pb-4';
    row.append(body);

    row.addEventListener('toggle', () => {
      if (!row.open) {
        body.replaceChildren();
        return;
      }
      if (body.childElementCount) return;
      body.append(renderOpenMicCard(
        entry.mic,
        false,
        isToday,
        isToday ? getSeattleNow(now).minutesSinceMidnight : null,
        entry.upcomingDate,
        selectedDate,
        entry.isUnconfirmed
      ));
    });

    list.append(row);
  });
  group.append(list);

  return group;
}

// Venue-calendar mics ("Select Tuesdays, posted monthly") are typed 'weekly'
// but only run on the dates the venue has posted, so they are not really every
// week and must get the exact-date badge like the monthly types. A plain
// weekly mic (even one with skipDates) is genuinely every week and gets none.
function openMicNeedsDateBadge(mic) {
  const recurrence = mic && mic.recurrence;
  if (!recurrence) return false;
  if (recurrence.type !== 'weekly') return true;
  return Boolean(recurrence.checkedAt || recurrence.confirmedThrough);
}

// The eyebrow above the day list. When the selected weekday is not today it
// says what today really is, so "Upcoming Open Mics" is never misread as
// happening today.
function buildOpenMicEyebrowText(isToday, now) {
  if (isToday) return 'Open Mics Today';
  return `Upcoming Open Mics · Today is ${formatOpenMicShortDate(now)}`;
}

// Format a stored YYYY-MM-DD key without building a Date, so the day cannot
// shift across time zones.
function formatCheckedAtDate(dateKey) {
  const parts = String(dateKey || '').split('-');
  if (parts.length !== 3) return '';
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(day)) return '';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
  return `${months[month - 1]} ${day}`;
}

function groupOpenMicsByClock(mics, minutesNow) {
  const startOf = (mic) => mic.startMinutes ?? mic.signupMinutes ?? 9999;
  const upcoming = mics.filter((mic) => startOf(mic) > minutesNow);
  const timed = upcoming.filter((mic) => startOf(mic) < 9999);
  const nextStart = timed.length ? Math.min(...timed.map(startOf)) : null;
  return {
    nextUp: upcoming.filter((mic) => startOf(mic) === nextStart),
    justStarted: mics
      .filter((mic) => startOf(mic) <= minutesNow && minutesNow - startOf(mic) < 60)
      .sort((a, b) => startOf(b) - startOf(a)),
    later: upcoming.filter((mic) => startOf(mic) !== nextStart),
    earlier: mics.filter((mic) => minutesNow - startOf(mic) >= 60)
  };
}

function getOpenMicClockKey(mics, minutesNow) {
  const clock = groupOpenMicsByClock(mics, minutesNow);
  return [clock.nextUp, clock.justStarted, clock.later, clock.earlier]
    .map((list) => list.map((mic) => mic.id).join(','))
    .join('|');
}

function formatOpenMicCountdown(startMinutes, minutesNow) {
  if (startMinutes === null || startMinutes === undefined) return '';
  const diff = startMinutes - minutesNow;
  if (diff === 0) return 'Starting now';
  const total = Math.abs(diff);
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  let length = `${minutes} min`;
  if (hours > 0) length = minutes ? `${hours} hr ${minutes} min` : `${hours} hr`;
  return diff > 0 ? `Starts in ${length}` : `Started ${length} ago`;
}

function getOpenMicStreet(address, city) {
  const full = String(address || '');
  if (!city) return full;
  const at = full.lastIndexOf(`, ${city},`);
  if (at > 0) return full.slice(0, at).trim();
  return full.startsWith(`${city},`) ? '' : full;
}

function selectOpenMicsForSeattleDate(allMics, date, compareCurrentTime) {
  const seattleNow = getSeattleNow(date);
  const { dayName, minutesSinceMidnight } = seattleNow;
  let todays = allMics.filter((mic) => openMicOccursOnSeattleDate(mic, seattleNow)).slice();

  // Sort strictly chronologically by start time (earliest to latest in the day)
  todays.sort((a, b) => {
    const timeA = a.startMinutes ?? a.signupMinutes ?? 9999;
    const timeB = b.startMinutes ?? b.signupMinutes ?? 9999;
    if (timeA !== timeB) return timeA - timeB;

    // If start times are identical, sort by closest distance if available
    if (userOpenMicLocation) {
      const distA = getOpenMicTravelEstimate(a)?.distanceMiles ?? Infinity;
      const distB = getOpenMicTravelEstimate(b)?.distanceMiles ?? Infinity;
      if (distA !== distB) return distA - distB;
    }

    return a.name.localeCompare(b.name);
  });

  // Highlight rule: the next mic that has not started; if none, the one that
  // started in the last hour. Ties keep the sort order above.
  let nextMic = null;
  if (compareCurrentTime) {
    const clock = groupOpenMicsByClock(todays, minutesSinceMidnight);
    nextMic = clock.nextUp[0] || clock.justStarted[0] || clock.later[0] || null;
  } else {
    nextMic = todays.length > 0 ? todays[0] : null;
  }

  // The last mic of the day is always the latest in time
  const lastMic = todays.length > 1 ? todays[todays.length - 1] : (todays.length === 1 ? todays[0] : null);

  return { dayName, todays, nextMic, lastMic };
}

function formatMinutesToClock(minutes) {
  if (minutes === null || minutes === undefined) return null;
  const normalizedMinutes = ((Number(minutes) % 1440) + 1440) % 1440;
  const hour24 = Math.floor(normalizedMinutes / 60);
  const minute = normalizedMinutes % 60;
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 || 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${suffix}`;
}

function degreesToRadians(degrees) {
  return Number(degrees) * Math.PI / 180;
}

function calculateHaversineMiles(fromLatitude, fromLongitude, toLatitude, toLongitude) {
  const latitudeDelta = degreesToRadians(toLatitude - fromLatitude);
  const longitudeDelta = degreesToRadians(toLongitude - fromLongitude);
  const fromLatitudeRadians = degreesToRadians(fromLatitude);
  const toLatitudeRadians = degreesToRadians(toLatitude);
  const a = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(fromLatitudeRadians) * Math.cos(toLatitudeRadians)
    * Math.sin(longitudeDelta / 2) ** 2;
  return EARTH_RADIUS_MILES * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function estimateOpenMicDriveMinutes(straightLineMiles) {
  const estimatedRoadMiles = Number(straightLineMiles) * ESTIMATED_ROAD_DISTANCE_MULTIPLIER;
  return Math.max(0, Math.round((estimatedRoadMiles / ESTIMATED_METRO_SPEED_MPH) * 60));
}

function estimateOpenMicTransitMinutes(straightLineMiles) {
  return Math.max(10, Math.round((Number(straightLineMiles) * 1.3 / 12) * 60 + 8));
}

function getOpenMicTravelEstimate(mic, userLocation = userOpenMicLocation) {
  if (!userLocation || mic.latitude === null || mic.longitude === null) return null;
  const distanceMiles = calculateHaversineMiles(
    userLocation.latitude,
    userLocation.longitude,
    mic.latitude,
    mic.longitude
  );
  return {
    distanceMiles,
    driveMinutes: estimateOpenMicDriveMinutes(distanceMiles),
    transitMinutes: estimateOpenMicTransitMinutes(distanceMiles)
  };
}

function getOpenMicReachability(mic, travelEstimate, currentSeattleMinutes) {
  if (!travelEstimate) return null;
  const deadlineMinutes = mic.signupMinutes ?? mic.startMinutes;
  if (deadlineMinutes === null) return null;
  const leaveByMinutes = deadlineMinutes
    - travelEstimate.driveMinutes
    - OPEN_MIC_ARRIVAL_BUFFER_MINUTES;
  const canMakeIt = currentSeattleMinutes <= leaveByMinutes;
  return {
    canMakeIt,
    leaveByMinutes,
    status: canMakeIt
      ? 'YOU CAN MAKE IT'
      : mic.signupMinutes !== null
        ? 'TOO LATE TO MAKE SIGNUP'
        : 'TOO LATE TO MAKE IT'
  };
}

function buildOpenMicTimeLabel(mic) {
  if (mic.name === 'Spice of Life Variety Open Mic') {
    const startLabel = formatMinutesToClock(mic.startMinutes);
    if (!startLabel) return 'Time not listed';
    const endLabel = formatMinutesToClock(mic.endMinutes);
    if (endLabel) return `${startLabel} - ${endLabel}`;
    return `Start ${startLabel}`;
  }
  const startLabel = formatMinutesToClock(mic.startMinutes);
  if (startLabel) return `Start ${startLabel}`;
  return 'Time not listed';
}

function buildOpenMicListButtonLabel(listLabel) {
  const month = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ].find((name) => new RegExp(`\\b${name}\\b`, 'i').test(String(listLabel || '')));
  return month ? `See ${month} List` : 'See List';
}

const TRIP_INTEL_DEFAULT_PARKING_HUNT_MINUTES = 8;
const TRIP_INTEL_SIGNUP_FALLBACK = 'Check with host or bar staff upon arrival.';
const TRIP_INTEL_PARKING_FALLBACK = 'Street and nearby neighborhood parking available.';
const tripIntelWeatherCache = new Map();
let activeTripIntel = null;
let tripIntelRequestToken = 0;
let tripIntelReturnFocus = null;

function getWeatherCondition(code) {
  const numericCode = Number(code);
  if (numericCode === 0) return { emoji: '☀️', label: 'Clear' };
  if (numericCode === 1) return { emoji: '🌤️', label: 'Mostly clear' };
  if ([2, 3].includes(numericCode)) return { emoji: '⛅', label: 'Partly cloudy' };
  if ([45, 48].includes(numericCode)) return { emoji: '🌫️', label: 'Fog' };
  if ([51, 53, 55, 56, 57].includes(numericCode)) return { emoji: '🌦️', label: 'Drizzle' };
  if ([61, 63, 65, 66, 67].includes(numericCode)) return { emoji: '🌧️', label: 'Rain' };
  if ([71, 73, 75, 77].includes(numericCode)) return { emoji: '🌨️', label: 'Snow' };
  if ([80, 81, 82].includes(numericCode)) return { emoji: '🌦️', label: 'Rain showers' };
  if ([85, 86].includes(numericCode)) return { emoji: '🌨️', label: 'Snow showers' };
  if ([95, 96, 99].includes(numericCode)) return { emoji: '⛈️', label: 'Thunderstorms' };
  return { emoji: '🌡️', label: 'Conditions unavailable' };
}

const OBA_API_KEY = 'ceb473d5-b12a-4833-82da-c4c721a62f17'; // Tip: Request your own free key from OneBusAway / Puget Sound Developer Portal for higher limits
const OBA_BASE_URL = 'https://api.pugetsound.onebusaway.org/api/where';
const transitArrivalsCache = new Map();

// JSONP request helper with proper cleanup and error handling
function fetchOneBusAwayJsonp(url) {
  return new Promise((resolve, reject) => {
    const callbackName = 'oba_cb_' + Math.random().toString(36).substring(2, 10);
    const script = document.createElement('script');
    let timedOut = false;

    const timeout = setTimeout(() => {
      timedOut = true;
      cleanup();
      reject(new Error('OneBusAway request timed out'));
    }, 6000);

    function cleanup() {
      if (script.parentNode) script.remove();
      delete window[callbackName];
      clearTimeout(timeout);
    }

    window[callbackName] = (data) => {
      if (timedOut) return;
      cleanup();
      resolve(data);
    };

    script.src = `${url}${url.includes('?') ? '&' : '?'}callback=${callbackName}`;
    script.onerror = () => {
      cleanup();
      reject(new Error('OneBusAway API rate-limited or unavailable'));
    };
    document.head.appendChild(script);
  });
}

async function fetchOneBusAwayTransit(originLat, originLon, destLat, destLon) {
  const cacheKey = `${originLat.toFixed(3)},${originLon.toFixed(3)}`;
  const nowMs = Date.now();

  // Return cached results if fetched within the last 60 seconds
  if (transitArrivalsCache.has(cacheKey)) {
    const cached = transitArrivalsCache.get(cacheKey);
    if (nowMs - cached.timestamp < 60000) {
      return cached.data;
    }
  }

  try {
    // Step 1: Find stops within 800m
    const stopsUrl = `${OBA_BASE_URL}/stops-for-location.json?key=${OBA_API_KEY}&lat=${originLat}&lon=${originLon}&radius=800`;
    const stopsData = await fetchOneBusAwayJsonp(stopsUrl);
    const stops = stopsData?.data?.list || [];

    if (!stops.length) {
      return { error: 'No Puget Sound transit stops within a 10-minute walk.' };
    }

    // Sort stops by distance to user
    stops.sort((a, b) => {
      const distA = calculateHaversineMiles(originLat, originLon, a.lat, a.lon);
      const distB = calculateHaversineMiles(originLat, originLon, b.lat, b.lon);
      return distA - distB;
    });

    // Query only the top 1-2 nearest stops to avoid 429 rate limiting
    const primaryStops = stops.slice(0, 2);
    const upcomingRoutes = [];

    for (const stop of primaryStops) {
      try {
        const arrivalsUrl = `${OBA_BASE_URL}/arrivals-and-departures-for-stop/${encodeURIComponent(stop.id)}.json?key=${OBA_API_KEY}&minutesBefore=0&minutesAfter=75`;
        const arrData = await fetchOneBusAwayJsonp(arrivalsUrl);
        const arrivals = arrData?.data?.entry?.arrivalsAndDepartures || [];
        const stopDistMiles = calculateHaversineMiles(originLat, originLon, stop.lat, stop.lon);
        const walkMinutes = Math.max(1, Math.round((stopDistMiles / 3.0) * 60));

        arrivals.forEach((arr) => {
          const targetTime = arr.predictedArrivalTime || arr.scheduledArrivalTime || arr.predictedDepartureTime || arr.scheduledDepartureTime;
          const minutesUntil = Math.round((targetTime - nowMs) / 60000);

          if (minutesUntil >= 0 && minutesUntil <= 90) {
            upcomingRoutes.push({
              routeShortName: arr.routeShortName || arr.routeId,
              headsign: arr.tripHeadsign || stop.direction || 'Inbound',
              minutesUntil,
              walkMinutes,
              stopName: stop.name,
              isRealTime: Boolean(arr.predictedArrivalTime || arr.predictedDepartureTime)
            });
          }
        });
      } catch (e) {
        // Continue if one stop fails
      }
    }

    // Sort by soonest departure
    upcomingRoutes.sort((a, b) => a.minutesUntil - b.minutesUntil);

    // Deduplicate: Keep ONLY 1 card per distinct Route number
    const uniqueRoutes = [];
    const seenRoutes = new Set();

    for (const item of upcomingRoutes) {
      const routeKey = String(item.routeShortName || item.routeId || '').trim().toLowerCase();
      if (routeKey && !seenRoutes.has(routeKey)) {
        seenRoutes.add(routeKey);
        uniqueRoutes.push(item);
      }
    }

    const result = {
      stopsFound: stops.length,
      nearestStop: primaryStops[0]?.name,
      routes: uniqueRoutes // Returns only distinct routes (e.g. Route 9 and Route 49)
    };

    transitArrivalsCache.set(cacheKey, { timestamp: nowMs, data: result });
    return result;
  } catch (err) {
    console.warn('OneBusAway transit lookup:', err.message);
    return { error: 'Live transit feed temporarily busy. Tap "Bus Routes" below for full schedule.' };
  }
}


async function fetchTripIntelWeather(mic) {
  const params = new URLSearchParams({
    latitude: String(mic.latitude),
    longitude: String(mic.longitude),
    current: 'temperature_2m,apparent_temperature,precipitation,weather_code',
    temperature_unit: 'fahrenheit',
    precipitation_unit: 'inch'
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
    signal: AbortSignal.timeout(9000)
  });
  if (!response.ok) throw new Error(`Weather request failed: HTTP ${response.status}`);
  const payload = await response.json();
  if (!payload.current) throw new Error('Weather response did not include current conditions');
  return payload.current;
}

function getCachedTripIntelWeather(mic) {
  const cacheKey = `${mic.latitude},${mic.longitude}`;
  if (!tripIntelWeatherCache.has(cacheKey)) {
    const request = fetchTripIntelWeather(mic).catch((error) => {
      tripIntelWeatherCache.delete(cacheKey);
      throw error;
    });
    tripIntelWeatherCache.set(cacheKey, request);
  }
  return tripIntelWeatherCache.get(cacheKey);
}

function getTripTrafficCondition(driveMinutes) {
  const minutes = Number(driveMinutes);
  if (minutes <= 20) return { label: 'Clear', className: 'text-emerald-400' };
  if (minutes <= 35) return { label: 'Moderate', className: 'text-yellow-400' };
  return { label: 'Heavy', className: 'text-red-400' };
}

async function hydrateTripIntelPillWeather(mic, weatherElement) {
  try {
    const weather = await getCachedTripIntelWeather(mic);
    if (!weatherElement.isConnected) return;
    const condition = getWeatherCondition(weather.weather_code);
    weatherElement.textContent = `${condition.emoji} ${Math.round(weather.temperature_2m)}°F`;
    weatherElement.setAttribute('aria-label', `${condition.label}, ${Math.round(weather.temperature_2m)} degrees Fahrenheit`);
  } catch {
    if (!weatherElement.isConnected) return;
    weatherElement.textContent = '🌡️ Weather unavailable';
    weatherElement.setAttribute('aria-label', 'Live weather unavailable');
  }
}

function summarizeNearbyParking(elements) {
  if (!Array.isArray(elements) || elements.length === 0) {
    return {
      summary: TRIP_INTEL_PARKING_FALLBACK,
      huntMinutes: 10
    };
  }

  const feeValues = elements.map((element) => String(element.tags?.fee || '').toLowerCase());
  const hasFree = feeValues.some((fee) => ['no', 'free'].includes(fee));
  const hasPaid = feeValues.some((fee) => ['yes', 'paid'].includes(fee));
  const parkingType = hasFree
    ? 'Free parking is mapped nearby.'
    : hasPaid
      ? 'Paid parking or meters are mapped nearby.'
      : 'Parking is mapped nearby; check access signs and posted restrictions.';
  const countLabel = `${elements.length} mapped parking ${elements.length === 1 ? 'option' : 'options'} within 300 m.`;
  return {
    summary: `${countLabel} ${parkingType}`,
    huntMinutes: elements.length >= 4 ? 4 : hasFree ? 6 : 7
  };
}

async function fetchTripIntelParking(mic) {
  const query = `[out:json][timeout:8];nwr["amenity"="parking"](around:300,${mic.latitude},${mic.longitude});out tags center;`;
  const response = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`, {
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error(`Parking request failed: HTTP ${response.status}`);
  const payload = await response.json();
  return summarizeNearbyParking(payload.elements);
}

function updateTripIntelTotals(driveMinutes, parkingHuntMinutes) {
  const drive = Math.max(0, Math.round(Number(driveMinutes) || 0));
  const parking = Math.max(0, Math.round(Number(parkingHuntMinutes) || 0));
  tripIntelDrive.textContent = `${drive} min`;
  tripIntelParkingHunt.textContent = `+${parking} min`;
  tripIntelTotal.textContent = `${drive + parking} min`;
  if (activeTripIntel) {
    activeTripIntel.driveMinutes = drive;
    activeTripIntel.parkingHuntMinutes = parking;
    activeTripIntel.totalMinutes = drive + parking;
  }
}

function closeTripIntelModal() {
  if (tripIntelModal.hidden) return;
  tripIntelRequestToken += 1;
  tripIntelModal.classList.remove('is-open');
  tripIntelModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('trip-intel-open');
  window.setTimeout(() => {
    tripIntelModal.hidden = true;
    activeTripIntel = null;
    tripIntelReturnFocus?.focus({ preventScroll: true });
    tripIntelReturnFocus = null;
  }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180);
}

let signupDetailsReturnFocus = null;

function openSignupDetailsModal(mic, trigger) {
  signupDetailsReturnFocus = trigger;
  signupDetailsVenueName.textContent = mic.venue || mic.name;
  signupDetailsText.textContent = mic.signupDetails;
  signupDetailsModal.hidden = false;
  signupDetailsModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('trip-intel-open');
  requestAnimationFrame(() => {
    signupDetailsModal.classList.add('is-open');
    signupDetailsClose.focus({ preventScroll: true });
  });
}

function closeSignupDetailsModal() {
  if (signupDetailsModal.hidden) return;
  signupDetailsModal.classList.remove('is-open');
  signupDetailsModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('trip-intel-open');
  window.setTimeout(() => {
    signupDetailsModal.hidden = true;
    signupDetailsReturnFocus?.focus({ preventScroll: true });
    signupDetailsReturnFocus = null;
  }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180);
}

async function openTripIntelModal(mic, travelEstimate, trigger) {
  if (!travelEstimate || mic.latitude === null || mic.longitude === null) return;
  const requestToken = ++tripIntelRequestToken;
  const venueName = mic.venue || mic.name;
  const defaultParkingHunt = mic.parkingHuntMinutes ?? TRIP_INTEL_DEFAULT_PARKING_HUNT_MINUTES;
  activeTripIntel = {
    mic,
    driveMinutes: travelEstimate.driveMinutes,
    parkingHuntMinutes: defaultParkingHunt,
    totalMinutes: travelEstimate.driveMinutes + defaultParkingHunt
  };
  tripIntelReturnFocus = trigger;
  tripIntelVenueName.textContent = venueName;
  tripIntelRoute.textContent = `Current location ➜ ${venueName} (${travelEstimate.distanceMiles.toFixed(1)} mi)`;
  tripIntelWeather.className = 'trip-intel-loading';
  tripIntelWeather.textContent = 'Loading live conditions…';
  tripIntelParking.textContent = 'Checking nearby parking…';
  tripIntelSignupLocation.textContent = mic.signupLocationNote || TRIP_INTEL_SIGNUP_FALLBACK;
  tripIntelFeedback.textContent = '';
  tripIntelAppleMaps.href = `https://maps.apple.com/?daddr=${encodeURIComponent(mic.address)}`;
  tripIntelGoogleMaps.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mic.address)}`;
  const originParam = userOpenMicLocation ? `&origin=${userOpenMicLocation.latitude},${userOpenMicLocation.longitude}` : '';
  tripIntelGoogleMapsTransit.href = `https://www.google.com/maps/dir/?api=1${originParam}&destination=${encodeURIComponent(mic.address)}&travelmode=transit`;
  if (tripIntelTransit) {
    tripIntelTransit.textContent = travelEstimate.transitMinutes ? `~${travelEstimate.transitMinutes} min` : '—';
  }
  updateTripIntelTotals(travelEstimate.driveMinutes, defaultParkingHunt);

  const transitContent = document.getElementById('tripIntelTransitContent');
  if (transitContent) {
    transitContent.innerHTML = '<p class="trip-intel-loading">Locating nearest bus lines &amp; live departures…</p>';
  }

  tripIntelModal.hidden = false;
  tripIntelModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('trip-intel-open');
  requestAnimationFrame(() => {
    tripIntelModal.classList.add('is-open');
    tripIntelClose.focus({ preventScroll: true });
  });

  const userLoc = userOpenMicLocation || { latitude: 47.6062, longitude: -122.3321 };

  const [weatherResult, parkingResult, transitResult] = await Promise.allSettled([
    getCachedTripIntelWeather(mic),
    fetchTripIntelParking(mic),
    fetchOneBusAwayTransit(userLoc.latitude, userLoc.longitude, mic.latitude, mic.longitude)
  ]);
  if (requestToken !== tripIntelRequestToken || tripIntelModal.hidden) return;

  if (weatherResult.status === 'fulfilled') {
    const weather = weatherResult.value;
    const condition = getWeatherCondition(weather.weather_code);
    const precipitation = Number(weather.precipitation) > 0
      ? `${Number(weather.precipitation).toFixed(2)} in precipitation`
      : 'No current precipitation';
    tripIntelWeather.className = 'trip-intel-weather-line';
    tripIntelWeather.innerHTML = `
      <span>${condition.emoji} <strong>${Math.round(weather.temperature_2m)}°F</strong> (feels ${Math.round(weather.apparent_temperature)}°)</span>
      <span>${condition.label} · ${precipitation}</span>
    `;
  } else {
    tripIntelWeather.className = 'trip-intel-loading';
    tripIntelWeather.textContent = 'Live weather is temporarily unavailable.';
  }

  if (parkingResult.status === 'fulfilled') {
    const parking = parkingResult.value;
    tripIntelParking.textContent = parking.summary;
    updateTripIntelTotals(travelEstimate.driveMinutes, mic.parkingHuntMinutes ?? parking.huntMinutes);
  } else {
    tripIntelParking.textContent = TRIP_INTEL_PARKING_FALLBACK;
    updateTripIntelTotals(travelEstimate.driveMinutes, defaultParkingHunt);
  }

  if (transitResult.status === 'fulfilled' && transitContent) {
    const transitData = transitResult.value;
    if (transitData.error || !transitData.routes?.length) {
      transitContent.innerHTML = `
        <div class="rounded-lg bg-zinc-950 p-3 border border-zinc-800 text-zinc-400">
          <p class="font-medium text-xs">${transitData.error || 'No active bus departures found right now.'}</p>
          <p class="text-[11px] text-zinc-500 mt-1">Use the "Bus Routes" button below for full schedule &amp; transfer steps.</p>
        </div>
      `;
    } else {
      const routeCards = transitData.routes.map((r) => `
        <div class="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/80 px-3 py-2.5">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <span class="rounded bg-blue-600 px-2 py-0.5 text-xs font-black text-white">Route ${r.routeShortName}</span>
              <span class="truncate text-xs font-bold text-zinc-200">${r.headsign}</span>
              ${r.isRealTime ? '<span class="text-[10px] text-emerald-400 font-bold">● Live</span>' : ''}
            </div>
            <p class="mt-1 text-[11px] text-zinc-400">Board at <span class="text-zinc-200 font-medium">${r.stopName}</span> (🚶 ~${r.walkMinutes} min walk)</p>
          </div>
          <div class="text-right pl-3">
            <span class="text-sm font-black ${r.minutesUntil <= 5 ? 'text-amber-400' : 'text-blue-300'}">in ${r.minutesUntil} min</span>
          </div>
        </div>
      `).join('');

      transitContent.innerHTML = `
        <div class="space-y-2">
          ${routeCards}
        </div>
      `;
    }
  }
}

function escapeIcsText(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function formatIcsFloatingDate(date) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}00`;
}

function downloadTripIntelReminder() {
  if (!activeTripIntel) return;
  const { mic, totalMinutes } = activeTripIntel;
  const signupMinutes = mic.signupMinutes ?? mic.startMinutes;
  if (signupMinutes === null) {
    tripIntelFeedback.textContent = 'A sign-up or start time is needed to set this reminder.';
    return;
  }

  const selectedDate = getNextSeattleWeekdayDate(
    selectedOpenMicDayName || getSeattleNow(new Date()).dayName,
    new Date()
  ).date;
  const selectedDateParts = getSeattleNow(selectedDate);
  const signupAt = new Date(Date.UTC(
    selectedDateParts.year,
    selectedDateParts.month - 1,
    selectedDateParts.dayOfMonth,
    Math.floor(signupMinutes / 60),
    signupMinutes % 60
  ));
  const leaveAt = new Date(signupAt.getTime() - totalMinutes * 60 * 1000);
  const reminderEnds = new Date(leaveAt.getTime() + 15 * 60 * 1000);
  const venueName = mic.venue || mic.name;
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Rickshaw//Trip Venue Intel//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${Date.now()}-${escapeIcsText(mic.id)}@rickshaw`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
    `DTSTART;TZID=America/Los_Angeles:${formatIcsFloatingDate(leaveAt)}`,
    `DTEND;TZID=America/Los_Angeles:${formatIcsFloatingDate(reminderEnds)}`,
    `SUMMARY:${escapeIcsText(`Leave now for ${venueName}`)}`,
    `LOCATION:${escapeIcsText(mic.address)}`,
    `DESCRIPTION:${escapeIcsText(`Allow ${totalMinutes} minutes for driving and parking before ${formatMinutesToClock(signupMinutes)} sign-up.`)}`,
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(`Leave now for ${venueName}`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `leave-for-${String(mic.id || 'open-mic').replace(/[^a-z0-9-]+/gi, '-')}.ics`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  tripIntelFeedback.textContent = `Calendar reminder created for ${formatMinutesToClock(signupMinutes - totalMinutes)}.`;
}
const tripIntelTransitCardBtn = document.getElementById('tripIntelTransitCardBtn');
if (tripIntelTransitCardBtn) {
  tripIntelTransitCardBtn.addEventListener('click', () => {
    const transitSection = document.getElementById('tripIntelTransitSection');
    if (transitSection) {
      transitSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      transitSection.classList.add('ring-2', 'ring-blue-500');
      setTimeout(() => transitSection.classList.remove('ring-2', 'ring-blue-500'), 1500);
    }
  });
}
tripIntelClose.addEventListener('click', closeTripIntelModal);
tripIntelModal.addEventListener('click', (event) => {
  if (event.target.matches('[data-trip-intel-close]')) closeTripIntelModal();
});
tripIntelAlarm.addEventListener('click', downloadTripIntelReminder);
signupDetailsClose.addEventListener('click', closeSignupDetailsModal);
signupDetailsModal.addEventListener('click', (event) => {
  if (event.target.matches('[data-signup-details-close]')) closeSignupDetailsModal();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !signupDetailsModal.hidden) closeSignupDetailsModal();
  if (event.key !== 'Tab' || signupDetailsModal.hidden) return;
  const focusable = [...signupDetailsModal.querySelectorAll('button:not([disabled]), a[href]')];
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !tripIntelModal.hidden) closeTripIntelModal();
  if (event.key !== 'Tab' || tripIntelModal.hidden) return;
  const focusable = [...tripIntelModal.querySelectorAll('button:not([disabled]), a[href]')];
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

function renderOpenMicTonightPanel(mics, nextMic, lastMic) {
  openMicTonightCount.textContent = `${mics.length} ${mics.length === 1 ? 'open mic' : 'open mics'}`;
  openMicTonightNext.textContent = nextMic
    ? `${formatMinutesToClock(nextMic.startMinutes) || 'Time TBD'} · ${nextMic.name}`
    : '—';

  openMicTonightLast.textContent = lastMic
    ? `${formatMinutesToClock(lastMic.startMinutes) || 'Time TBD'} · ${lastMic.name}`
    : '—';

  const items = mics.map((mic) => {
    const isNext = nextMic && mic.id === nextMic.id;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `group flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#00C805]${isNext ? ' open-mic-tonight-item--active' : ''}`;
    button.dataset.openMicTonightItem = mic.id;

    const time = document.createElement('span');
    time.dataset.time = '';
    time.className = `w-16 shrink-0 text-xs font-black ${isNext ? 'text-[#00C805]' : 'text-zinc-500'}`;
    time.textContent = formatMinutesToClock(mic.startMinutes) || 'TBD';

    const name = document.createElement('span');
    name.dataset.name = '';
    name.className = `min-w-0 flex-1 truncate text-sm font-semibold ${isNext ? 'text-white font-bold' : 'text-zinc-300'} group-hover:text-white`;
    name.textContent = mic.name;

    const arrow = document.createElement('span');
    arrow.className = 'text-zinc-700 transition group-hover:translate-x-0.5 group-hover:text-[#00C805]';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '→';

    button.append(time, name, arrow);
    button.addEventListener('click', () => {
      setActiveOpenMic(mic.id);
      const card = document.getElementById(`open-mic-card-${mic.id}`);
      if (!card) return;
      const fold = card.closest('details');
      if (fold) fold.open = true;
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card.focus({ preventScroll: true });
    });
    return button;
  });
  openMicTonightList.replaceChildren(...items);
}

function refreshOpenMicActiveHighlight() {
  document.querySelectorAll('[data-open-mic-tonight-item]').forEach((button) => {
    const isActive = button.dataset.openMicTonightItem === activeOpenMicId;
    button.classList.toggle('open-mic-tonight-item--active', isActive);
    const time = button.querySelector('[data-time]');
    const name = button.querySelector('[data-name]');
    if (time) time.className = `w-16 shrink-0 text-xs font-black ${isActive ? 'text-[#00C805]' : 'text-zinc-500'}`;
    if (name) name.className = `min-w-0 flex-1 truncate text-sm font-semibold ${isActive ? 'text-white font-bold' : 'text-zinc-300'} group-hover:text-white`;
  });
}

function showCoffeeLink(card) {
  const template = document.getElementById('openMicCoffeeTemplate');
  if (!card || !template) return;
  if (card.querySelector('.open-mic-coffee')) return;
  document.querySelectorAll('.open-mic-coffee').forEach((el) => el.remove());
  card.append(template.content.cloneNode(true));
}

function setActiveOpenMic(id) {
  activeOpenMicId = id;
  document.querySelectorAll('.open-mic-card--active').forEach((el) => el.classList.remove('open-mic-card--active'));
  const card = document.getElementById(`open-mic-card-${id}`);
  card?.classList.add('open-mic-card--active');
  showCoffeeLink(card);
  refreshOpenMicActiveHighlight();
}

// Card actions were easy to miss on phones, so they run at a 44px touch
// target rather than the 11px pill they started as. The accent has to sit in
// the resting state too: a phone never fires :hover, so buttons that only
// turned green on hover read as plain labels to every visitor on a handset.
const MIC_ACTION_BUTTON_CLASS =
  'inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md '
  + 'border border-[#00C805]/50 bg-[#00C805]/10 px-4 py-2.5 text-[13px] font-semibold '
  + 'text-[#00C805] transition hover:border-[#00C805] hover:bg-[#00C805]/20 '
  + 'active:bg-[#00C805]/30 active:translate-y-px';

// Two kinds of action share that row: one opens a panel on this page, the
// other hands off to Instagram or the dialer. The mark says which, so nobody
// loses their place in the list by tapping the wrong one. U+FE0E keeps the
// symbols as monochrome text rather than letting the phone swap in emoji.
const MIC_ACTION_MARK_MODAL = 'ⓘ';
const MIC_ACTION_MARK_EXTERNAL = '↗︎';
const MIC_ACTION_MARK_PHONE = '☎︎';

function setMicActionContent(button, label, { leading = '', trailing = '' } = {}) {
  const parts = [];
  const mark = (symbol, className) => {
    const span = document.createElement('span');
    span.setAttribute('aria-hidden', 'true');
    if (className) span.className = className;
    span.textContent = symbol;
    return span;
  };
  if (leading) parts.push(mark(leading));
  const text = document.createElement('span');
  text.textContent = label;
  parts.push(text);
  if (trailing) parts.push(mark(trailing, 'text-[#00C805]/70'));
  button.replaceChildren(...parts);
}

function createOpenMicCityLine(city, miles, tagName = 'p', options = {}) {
  const svgMarkup = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>';
  const cityLine = document.createElement(tagName);
  cityLine.className = 'open-mic-city';
  const showHint = options.pinAsButton === true && !userOpenMicLocation && !hasSeenDistancePinHint();
  if (options.pinAsButton === true) {
    cityLine.classList.add('open-mic-city--button');
  } else {
    cityLine.innerHTML = svgMarkup;
  }
  if (options.pinAsButton === true) {
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'open-mic-city__pin';
    if (showHint) pin.classList.add('open-mic-city__pin--pulse');
    pin.setAttribute('aria-label', userOpenMicLocation ? 'Hide distance' : 'Show distance');
    pin.innerHTML = svgMarkup;
    pin.addEventListener('click', (event) => {
      event.stopPropagation();
      toggleOpenMicDistance();
    });
    cityLine.append(pin);
  }
  const cityName = document.createElement('span');
  cityName.textContent = city;
  cityLine.append(cityName);
  if (miles !== null && miles !== undefined) {
    const milesLabel = document.createElement('span');
    milesLabel.className = 'open-mic-city__miles';
    milesLabel.textContent = `· ${Math.round(miles)} mi`;
    cityLine.append(milesLabel);
  }
  if (showHint) {
    const hint = document.createElement('span');
    hint.className = 'open-mic-city__hint';
    hint.textContent = 'Tap for distance';
    cityLine.append(hint);
  }
  return cityLine;
}

function renderOpenMicCard(mic, isNext, isToday = true, currentSeattleMinutes = null, upcomingDate = null, selectedDateObj = null, isUnconfirmed = false, isSearchResult = false) {
  const selectedHoliday = selectedDateObj instanceof Date && !Number.isNaN(selectedDateObj.getTime())
    ? getOpenMicHoliday(selectedDateObj)
    : null;
  const holidayStatus = selectedHoliday ? getOpenMicHolidayStatus(mic, selectedDateObj) : null;
  const holidayConfirmation = holidayStatus === 'confirmed'
    ? mic.holidayConfirmed?.[formatSeattleIsoDate(selectedDateObj)]
    : null;
  const isLockedPreview = Boolean(upcomingDate) || isUnconfirmed || holidayStatus === 'off';
  const card = document.createElement('article');
  card.id = `open-mic-card-${mic.id}`;
  card.tabIndex = -1;
  card.className = isLockedPreview
    ? 'open-mic-card relative rounded-xl border border-dashed border-zinc-600 bg-zinc-900/40 p-4 opacity-90 transition hover:opacity-100'
    : 'open-mic-card relative cursor-pointer rounded-xl border border-zinc-800 bg-zinc-900/45 p-4 transition hover:border-zinc-700 hover:bg-zinc-900/70';

  if (!isLockedPreview) {
    // Highlight the soonest mic by default; clicking any card moves the highlight.
    if (isNext) card.classList.add('open-mic-card--active');
    card.addEventListener('click', () => setActiveOpenMic(mic.id));
  }

  const badges = document.createElement('div');
  badges.className = 'open-mic-badges mb-2 flex min-h-5 flex-wrap items-center gap-1.5';

  if (isLockedPreview) {
    if (holidayStatus === 'off') {
      // The mic normally runs this holiday but the host marked it off. Keep the
      // locked-preview styling and say which holiday, then when it returns.
      const badge = document.createElement('span');
      badge.className = 'inline-block rounded-lg border border-red-500 bg-red-600/30 px-3.5 py-2 text-sm font-black uppercase tracking-wider text-red-200 shadow-sm';
      badge.textContent = `Off for ${selectedHoliday.name}`;
      badges.append(badge);

      if (upcomingDate) {
        const nextBadge = document.createElement('span');
        nextBadge.className = 'inline-block rounded-lg border border-amber-400/70 bg-amber-500/15 px-3.5 py-2 text-sm font-black uppercase tracking-wider text-amber-200 shadow-sm';
        nextBadge.textContent = `Next one: ${formatUpcomingOpenMicDate(upcomingDate)}`;
        badges.append(nextBadge);
      }
    } else if (!holidayStatus && isUnconfirmed) {
      // Beyond the venue's posted calendar this is not a cancellation, so one
      // amber note replaces the red "not happening" and "next one" badges.
      const badge = document.createElement('span');
      badge.className = 'inline-block rounded-lg border border-amber-400/70 bg-amber-500/15 px-3.5 py-2 text-sm font-black uppercase tracking-wider text-amber-200 shadow-sm';
      badge.textContent = 'Schedule not posted yet - check the venue';
      badges.append(badge);
    } else if (!holidayStatus) {
      const badge = document.createElement('span');
      // Monthly mics have odd schedules, so the card names the exact selected date.
      badge.className = 'inline-block rounded-lg border border-red-500 bg-red-600/30 px-3.5 py-2 text-sm font-black uppercase tracking-wider text-red-200 shadow-sm';
      badge.textContent = isToday ? 'Not happening tonight' : `Not happening ${formatOpenMicShortDate(selectedDateObj)}`;
      badges.append(badge);

      const nextBadge = document.createElement('span');
      nextBadge.className = 'inline-block rounded-lg border border-amber-400/70 bg-amber-500/15 px-3.5 py-2 text-sm font-black uppercase tracking-wider text-amber-200 shadow-sm';
      nextBadge.textContent = `Next one: ${formatUpcomingOpenMicDate(upcomingDate)}`;
      badges.append(nextBadge);
    }

  } else if (isNext) {
    const badge = document.createElement('span');
    badge.className = 'inline-block rounded bg-[#00C805] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-black';
    badge.textContent = 'Next Open Mic';
    badges.append(badge);

    if (isToday && (!selectedHoliday || holidayStatus === 'confirmed')) {
      const todayBadge = document.createElement('span');
      todayBadge.className = 'inline-block rounded border border-zinc-700 bg-zinc-900/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-300';
      todayBadge.textContent = 'Happening Today';
      badges.append(todayBadge);
    }
  }
  card.append(badges);

  const needsDateBadge = openMicNeedsDateBadge(mic);
  if (!isLockedPreview && needsDateBadge && selectedDateObj
    && (!selectedHoliday || holidayStatus === 'confirmed')) {
    const confirmBadge = document.createElement('span');
    confirmBadge.className = 'inline-block rounded border border-[#00C805]/50 bg-[#00C805]/10 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-[#00C805]';
    confirmBadge.textContent = isToday ? '✓ Happening tonight!' : `✓ Happening ${formatOpenMicShortDate(selectedDateObj)}!`;
    badges.append(confirmBadge);
  }

  if (selectedHoliday && holidayStatus === 'confirmed') {
    const badge = document.createElement('span');
    badge.className = 'inline-block rounded border border-[#00C805]/50 bg-[#00C805]/10 px-2.5 py-1 text-xs font-black uppercase tracking-wider text-[#00C805]';
    badge.textContent = '✓ Confirmed on';
    badges.append(badge);

    const note = document.createElement('p');
    note.className = 'open-mic-holiday-note open-mic-holiday-note--confirmed';
    const checkedLabel = formatCheckedAtDate(holidayConfirmation?.confirmedOn);
    if (holidayConfirmation?.source === 'venue-post') {
      note.textContent = checkedLabel ? `Venue posted it · checked ${checkedLabel}` : 'Venue posted it';
    } else {
      note.textContent = checkedLabel ? `Host confirmed ${checkedLabel}` : 'Host confirmed';
    }
    card.append(note);
  } else if (selectedHoliday && holidayStatus === 'unconfirmed') {
    const badge = document.createElement('span');
    badge.className = 'inline-block rounded border border-amber-400/70 bg-amber-500/15 px-2.5 py-1 text-xs font-black uppercase tracking-wider text-amber-200';
    badge.textContent = 'Not confirmed';
    badges.append(badge);

    const note = document.createElement('p');
    note.className = 'open-mic-holiday-note open-mic-holiday-note--unconfirmed';
    note.append(document.createTextNode('Ask before you go'));
    const contactHref = String(mic.contact || '');
    if (/^https?:\/\//i.test(contactHref)) {
      const link = document.createElement('a');
      link.href = contactHref;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className = 'open-mic-holiday-note__link';
      link.textContent = 'Message host';
      note.append(document.createTextNode(' · '), link);
    } else if (/^tel:/i.test(contactHref)) {
      const link = document.createElement('a');
      link.href = contactHref;
      link.className = 'open-mic-holiday-note__link';
      link.textContent = 'Call host';
      note.append(document.createTextNode(' · '), link);
    }
    card.append(note);
  }

  const headingRow = document.createElement('div');
  headingRow.className = 'flex items-start justify-between gap-4';

  const name = document.createElement('h3');
  name.className = 'min-w-0 text-base font-black leading-tight text-zinc-50 sm:text-lg';
  name.textContent = mic.name;

  const startTime = document.createElement('p');
  startTime.className = `shrink-0 text-sm font-black ${isNext && !isLockedPreview ? 'text-[#00C805]' : 'text-zinc-200'}`;
  startTime.textContent = formatMinutesToClock(mic.startMinutes) || 'Time TBD';
  const city = getOpenMicCity(mic);
  if (city) {
    const cityTravel = getOpenMicTravelEstimate(mic);
    const cityLine = createOpenMicCityLine(city, cityTravel ? cityTravel.distanceMiles : null, 'p', { pinAsButton: true });
    name.classList.add('mt-1');
    headingRow.append(cityLine, startTime);
    card.append(headingRow, name);
  } else {
    headingRow.append(name, startTime);
    card.append(headingRow);
  }
  if (!isLockedPreview && isToday && currentSeattleMinutes !== null && mic.startMinutes !== null && mic.startMinutes !== undefined) {
    const countdown = document.createElement('p');
    countdown.className = `open-mic-countdown${mic.startMinutes < currentSeattleMinutes ? ' open-mic-countdown--started' : ''}`;
    countdown.dataset.start = String(mic.startMinutes);
    countdown.dataset.day = getSeattleNow(new Date()).dayName;
    countdown.textContent = formatOpenMicCountdown(mic.startMinutes, currentSeattleMinutes);
    card.append(countdown);
  }
  const street = getOpenMicStreet(mic.address, city);
  if (street) {
    const address = document.createElement('p');
    address.className = 'open-mic-street';
    address.textContent = street;
    card.append(address);
  }

  const venueIsRedundant = mic.venue
    && mic.name.toLowerCase().includes(mic.venue.toLowerCase());
  if (mic.venue && !venueIsRedundant) {
    const venue = document.createElement('p');
    venue.className = 'mt-1 text-sm font-semibold text-zinc-300';
    venue.textContent = mic.venue;
    card.append(venue);
  }

  if (mic.recurrenceText) {
    const recurrence = document.createElement('p');
    recurrence.className = 'mt-1 text-[10px] font-bold uppercase tracking-wide text-[#00C805]';
    recurrence.textContent = mic.recurrenceText;
    card.append(recurrence);
  }

  const timeLine = document.createElement('p');
  timeLine.className = 'open-mic-time-line';
  timeLine.textContent = buildOpenMicTimeLabel(mic);
  card.append(timeLine);

  // Locked previews already carry a "Next one" badge, so only live cards add it.
  if (!isLockedPreview) {
    const nextNote = buildNextOpenMicNote(
      mic,
      selectedDateObj,
      'Next one after this:',
      'mt-1 text-sm font-semibold text-[#00C805]'
    );
    if (nextNote) card.append(nextNote);
  }

  const travelEstimate = getOpenMicTravelEstimate(mic);
  if (travelEstimate) {
    if (
      isToday
      && currentSeattleMinutes !== null
      && openMicReachabilityRequests.has(mic.id)
    ) {
      const reachability = getOpenMicReachability(mic, travelEstimate, currentSeattleMinutes);
      if (reachability) {
        const reachabilityBadge = document.createElement('div');
        reachabilityBadge.className = `mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border ${reachability.canMakeIt
          ? 'border-[#00C805]/30 bg-zinc-950/90 shadow-[0_0_15px_rgba(0,200,5,0.15)]'
          : 'border-rose-500/30 bg-zinc-950/90 shadow-[0_0_15px_rgba(244,63,94,0.15)]'
          } px-3.5 py-2`;

        const statusWrap = document.createElement('div');
        statusWrap.className = 'flex items-center gap-2';

        const statusDot = document.createElement('span');
        statusDot.className = `inline-block h-2 w-2 rounded-full ${reachability.canMakeIt
          ? 'bg-[#00C805] shadow-[0_0_8px_#00C805]'
          : 'bg-rose-500 shadow-[0_0_8px_#f43f5e]'
          }`;

        const statusText = document.createElement('span');
        statusText.className = `text-xs font-black tracking-wider uppercase ${reachability.canMakeIt ? 'text-emerald-400' : 'text-rose-400'
          }`;
        statusText.textContent = reachability.status;

        statusWrap.append(statusDot, statusText);

        const leaveByWrap = document.createElement('div');
        leaveByWrap.className = 'flex items-center gap-1.5 text-xs text-zinc-300';
        leaveByWrap.innerHTML = `
          <svg class="h-3.5 w-3.5 shrink-0 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          <span class="text-zinc-400 font-medium">Leave by</span>
          <span class="font-bold text-white">${formatMinutesToClock(reachability.leaveByMinutes)}</span>
        `;

        reachabilityBadge.append(statusWrap, leaveByWrap);
        card.append(reachabilityBadge);
      }
    }

    const travelBadge = document.createElement('button');
    travelBadge.type = 'button';
    travelBadge.className = 'trip-intel-trigger mt-2.5 inline-flex flex-wrap items-center gap-x-2 gap-y-1.5 rounded-full border border-emerald-800/70 bg-zinc-950 px-3 py-2 text-xs shadow-[0_0_10px_rgba(34,197,94,0.1)] sm:flex-nowrap';
    travelBadge.setAttribute('aria-label', `Open trip and venue information for ${mic.venue || mic.name}`);
    const traffic = getTripTrafficCondition(travelEstimate.driveMinutes);
    travelBadge.innerHTML = `
      <span class="trip-intel-live-dot" aria-hidden="true"></span>
      <span class="font-bold text-white">${travelEstimate.distanceMiles.toFixed(1)} mi</span>
      <span class="trip-intel-pill-separator" aria-hidden="true">•</span>
      <span class="whitespace-nowrap text-zinc-200">🚗 ${travelEstimate.driveMinutes} min (<span class="font-bold ${traffic.className}">${traffic.label}</span>)</span>
      <span class="trip-intel-pill-separator" aria-hidden="true">•</span>
      <span data-trip-pill-weather class="whitespace-nowrap font-semibold text-zinc-200" aria-label="Loading live weather">🌡️ --°F</span>
      <span class="hidden text-zinc-600 sm:inline" aria-hidden="true">|</span>
      <span class="trip-intel-pill-cta">🚗 Directions & Transit <span class="trip-intel-pill-arrow" aria-hidden="true">↗</span></span>
    `;
    travelBadge.addEventListener('click', () => openTripIntelModal(mic, travelEstimate, travelBadge));
    card.append(travelBadge);
    hydrateTripIntelPillWeather(mic, travelBadge.querySelector('[data-trip-pill-weather]'));
  }

  const hasMeta = mic.micType || mic.price || mic.ageRequirement;

  if (hasMeta) {
    const metaContainer = document.createElement('div');
    metaContainer.className = 'mt-3 flex flex-wrap items-center gap-2';

    if (mic.micType) {
      const typeBadge = document.createElement('span');
      const isCoreType = /comedy|music|variety|anything is allowed/i.test(mic.micType);
      typeBadge.className = isCoreType
        ? 'rounded-md border border-red-500 bg-red-950/50 px-2.5 py-1 text-xs font-black uppercase tracking-wider text-red-200 shadow-[0_0_8px_rgba(239,68,68,0.25)]'
        : 'rounded-md border border-red-500/40 bg-red-950/30 px-2.5 py-1 text-xs font-black uppercase tracking-wider text-red-300';
      typeBadge.textContent = mic.micType;
      metaContainer.append(typeBadge);
    }

    if (mic.price) {
      const priceBadge = document.createElement('span');
      const isFree = /free/i.test(mic.price);
      priceBadge.className = `rounded-md border border-zinc-700 bg-zinc-900/90 px-2.5 py-1 text-xs font-bold ${isFree ? 'text-[#00C805]' : 'text-zinc-200'}`;
      priceBadge.textContent = mic.price;
      metaContainer.append(priceBadge);
    }

    if (mic.ageRequirement) {
      const ageBadge = document.createElement('span');
      ageBadge.className = 'rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs font-semibold text-zinc-400';
      ageBadge.textContent = mic.ageRequirement;
      metaContainer.append(ageBadge);
    }

    card.append(metaContainer);
  }

  if (mic.notes) {
    const notesContainer = document.createElement('div');
    notesContainer.className = 'mt-3 rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-3';

    const notesLabel = document.createElement('span');
    notesLabel.className = 'text-[10px] font-black uppercase tracking-wider text-zinc-400 block mb-1';
    notesLabel.textContent = 'Details & Rules';

    const notesText = document.createElement('p');
    notesText.className = 'text-sm font-semibold leading-relaxed text-zinc-200';
    notesText.textContent = mic.notes;

    notesContainer.append(notesLabel, notesText);
    card.append(notesContainer);
  }

  const cardHost = getOpenMicHost(mic, upcomingDate || selectedDateObj);
  // When a list link exists the host is shown on that button instead of as a line.
  const hostOnListButton = Boolean(cardHost && mic.listUrl);
  const hostBadgeClass = 'inline-flex items-center gap-1.5 rounded-md border border-amber-400/80 bg-gradient-to-r from-amber-500/25 to-amber-400/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.35)] transition hover:border-amber-300 hover:text-amber-100 hover:shadow-[0_0_16px_rgba(251,191,36,0.5)]';
  const buildHostBadgeContent = (el) => {
    const icon = document.createElement('span');
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '🎤';
    const label = document.createElement('span');
    label.className = 'text-amber-400/90 font-bold normal-case tracking-normal';
    label.textContent = 'Host:';
    const name = document.createElement('span');
    name.className = 'normal-case tracking-normal text-white';
    name.textContent = cardHost;
    el.replaceChildren(icon, label, name);
  };
  const cardFeature = getOpenMicFeature(mic, upcomingDate || selectedDateObj);
  if ((cardHost && !hostOnListButton) || cardFeature) {
    const hostRow = document.createElement('div');
    hostRow.className = 'mt-3 flex flex-wrap items-center gap-2';
    if (cardHost && !hostOnListButton) {
      const hostBadge = document.createElement('span');
      hostBadge.className = hostBadgeClass;
      buildHostBadgeContent(hostBadge);
      hostRow.append(hostBadge);
    }
    if (cardFeature) {
      const featureBadge = document.createElement('span');
      featureBadge.className = 'inline-flex items-center gap-1.5 rounded-md border border-fuchsia-400/70 bg-gradient-to-r from-fuchsia-500/20 to-fuchsia-400/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-fuchsia-200';
      const icon = document.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = '⭐';
      const label = document.createElement('span');
      label.className = 'text-fuchsia-300/90 font-bold normal-case tracking-normal';
      label.textContent = 'Featuring:';
      const name = document.createElement('span');
      name.className = 'normal-case tracking-normal text-white';
      name.textContent = cardFeature;
      featureBadge.replaceChildren(icon, label, name);
      hostRow.append(featureBadge);
    }
    card.append(hostRow);
  }
  if (mic.wheelchairAccessible) {
    const details = document.createElement('p');
    details.className = 'mt-3 text-sm font-medium leading-6 text-zinc-300';
    details.textContent = 'Wheelchair accessible';
    card.append(details);
  }

  let actions = null;
  if (mic.address || mic.website || mic.signupDetails || mic.contact || mic.listUrl || (travelEstimate && isToday)) {
    actions = document.createElement('div');
    actions.className = 'mt-3 flex flex-wrap gap-2 border-t border-zinc-800/80 pt-3';

    if (mic.website) {
      const websiteLink = document.createElement('a');
      websiteLink.href = mic.website;
      websiteLink.target = '_blank';
      websiteLink.rel = 'noopener noreferrer';
      websiteLink.className = MIC_ACTION_BUTTON_CLASS;
      setMicActionContent(
        websiteLink,
        mic.signupType === 'online' ? 'Online Signup' : 'Website / Signup',
        { trailing: MIC_ACTION_MARK_EXTERNAL }
      );
      actions.append(websiteLink);
    }

    if (mic.signupDetails) {
      const signupDetailsButton = document.createElement('button');
      signupDetailsButton.type = 'button';
      signupDetailsButton.setAttribute('aria-haspopup', 'dialog');
      signupDetailsButton.setAttribute('aria-controls', 'signupDetailsModal');
      signupDetailsButton.className = MIC_ACTION_BUTTON_CLASS;
      setMicActionContent(signupDetailsButton, 'Signup details', { leading: MIC_ACTION_MARK_MODAL });
      signupDetailsButton.addEventListener('click', () => openSignupDetailsModal(mic, signupDetailsButton));
      actions.append(signupDetailsButton);
    }

    if (mic.listUrl) {
      const listLink = document.createElement('a');
      listLink.href = mic.listUrl;
      listLink.target = '_blank';
      listLink.rel = 'noopener noreferrer';
      if (hostOnListButton) {
        listLink.className = hostBadgeClass;
        buildHostBadgeContent(listLink);
        listLink.title = buildOpenMicListButtonLabel(mic.listLabel);
      } else {
        listLink.className = MIC_ACTION_BUTTON_CLASS;
        setMicActionContent(listLink, buildOpenMicListButtonLabel(mic.listLabel), {
          trailing: MIC_ACTION_MARK_EXTERNAL
        });
      }
      actions.append(listLink);
    }

    if (mic.contact) {
      const contactLink = document.createElement('a');
      contactLink.href = mic.contact;
      if (mic.contactIsLink) {
        contactLink.target = '_blank';
        contactLink.rel = 'noopener noreferrer';
      }
      contactLink.className = MIC_ACTION_BUTTON_CLASS;
      setMicActionContent(contactLink, mic.contactLabel, mic.contactIsLink
        ? { trailing: MIC_ACTION_MARK_EXTERNAL }
        : { leading: MIC_ACTION_MARK_PHONE });
      actions.append(contactLink);
    }

    card.append(actions);
  }

  // Every card, including a locked preview, offers a quiet way to report a
  // correction. The date defaults to the day currently selected on the picker.
  if (!actions) {
    actions = document.createElement('div');
    actions.className = 'mt-3 flex flex-wrap gap-2 border-t border-zinc-800/80 pt-3';
    card.append(actions);
  }
  const reportDateValue = selectedDateObj instanceof Date && !Number.isNaN(selectedDateObj.getTime())
    ? formatSeattleIsoDate(selectedDateObj)
    : formatSeattleIsoDate(new Date());
  const reportButton = document.createElement('button');
  reportButton.type = 'button';
  reportButton.className = 'ml-auto shrink-0 text-xs font-semibold text-zinc-500 underline decoration-zinc-700 underline-offset-2 transition hover:text-zinc-300';
  reportButton.textContent = 'Report a change';
  reportButton.setAttribute('aria-label', `Report a change to ${mic.name}`);
  reportButton.addEventListener('click', (event) => {
    event.stopPropagation();
    openReportForMic(mic, reportDateValue);
  });
  actions.append(reportButton);

  const checkedAt = normalizeDateKey(mic.recurrence?.checkedAt);
  if (checkedAt) {
    const checkedNote = document.createElement('p');
    checkedNote.className = 'mt-2 text-xs text-zinc-500';
    checkedNote.textContent = `Checked against the venue calendar on ${formatCheckedAtDate(checkedAt)}`;
    card.append(checkedNote);
  }

  return card;
}

let openMicMapRenderToken = 0;
let lastRenderedOpenMicNextId = null;
let lastRenderedOpenMicClockKey = '';
let openMicEarlierOpen = false;

// Search mode moves the share control into the title row and hides the
// Next/Last summary, which has nothing to show for search results. The normal
// day list puts both back exactly as they were.
function resetOpenMicSearchChrome() {
  openMicMapSection.classList.remove('openmicmap-search-mode');
  if (openMicSearchShareSlot) openMicSearchShareSlot.replaceChildren();
  const summary = openMicTonightNext.closest('dl');
  if (summary) summary.hidden = false;
}

function openMicListHasPrerender(listEl) {
  return Boolean(listEl && (listEl.querySelector('.seo-card') || listEl.querySelector('.seo-list')));
}

function appendOpenMicClockSections(list, clock, buildCard) {
  const addSection = (label, mics) => {
    if (!mics.length) return;
    if (label) {
      const heading = document.createElement('p');
      heading.className = 'open-mic-clock-heading';
      heading.textContent = label;
      list.append(heading);
    }
    mics.forEach((mic) => list.append(buildCard(mic)));
  };
  addSection('', clock.nextUp);
  addSection('Just started', clock.justStarted);
  addSection('Later today', clock.later);
  if (!clock.earlier.length) return;
  const fold = document.createElement('details');
  fold.className = 'open-mic-earlier';
  fold.open = openMicEarlierOpen;
  fold.addEventListener('toggle', () => { openMicEarlierOpen = fold.open; });
  const summary = document.createElement('summary');
  summary.textContent = `${clock.earlier.length} earlier ${clock.earlier.length === 1 ? 'mic' : 'mics'}`;
  const body = document.createElement('div');
  body.className = 'open-mic-earlier__body';
  clock.earlier.forEach((mic) => body.append(buildCard(mic)));
  fold.append(summary, body);
  list.append(fold);
}

async function renderOpenMicMapView() {
  const renderToken = ++openMicMapRenderToken;
  const hasPrerender = openMicListHasPrerender(openMicMapList);
  if (!hasPrerender) openMicMapList.replaceChildren();
  openMicMapStatus.hidden = true;
  const now = new Date();
  if (!selectedOpenMicDayName) selectedOpenMicDayName = getSeattleNow(now).dayName;
  const selectedDate = getNextSeattleWeekdayDate(selectedOpenMicDayName, now);
  const selectedDateParts = getSeattleNow(selectedDate.date);
  // The prerendered cards are today's, so they only stay up while today loads.
  if (hasPrerender && !selectedDate.isToday) openMicMapList.replaceChildren();
  openMicMapDayLabel.textContent = selectedDateParts.dayName;
  openMicMapDateLabel.textContent = formatSeattleCalendarDate(selectedDate.date);
  openMicLocationStatus.classList.remove('text-left');
  openMicTonightTitle.textContent = `${selectedDateParts.dayName}'s Mics`;
  if (openMicMapEyebrow) openMicMapEyebrow.textContent = buildOpenMicEyebrowText(selectedDate.isToday, now);
  if (openMicTonightEyebrow) openMicTonightEyebrow.textContent = 'Selected day';
  updateOpenMicDaySelector(selectedDateParts.dayName);
  updateOpenMicTypeFilter(selectedOpenMicType);

  try {
    const everyMic = await loadOpenMicData();
    const allMics = filterOpenMicsByType(everyMic, selectedOpenMicType);
    if (renderToken !== openMicMapRenderToken) return;

    openMicSearchMics = allMics;
    openMicDayButtons.forEach((button) => button.classList.remove('opacity-40'));
    if (compactOpenMicSearchText(openMicSearchQuery)) {
      updateOpenMicTypeCounts(null);
      if (hasPrerender) openMicMapList.replaceChildren();
      renderOpenMicSearchResults(allMics, now);
      return;
    }

    resetOpenMicSearchChrome();
    if (hasPrerender) openMicMapList.replaceChildren();
    const selectedHoliday = getOpenMicHoliday(selectedDate.date);
    if (selectedHoliday) {
      openMicMapList.append(buildOpenMicHolidayBanner(selectedHoliday, selectedDate.date, now));
    }
    const { dayName, todays, nextMic, lastMic } = selectOpenMicsForSeattleDate(
      allMics,
      selectedDate.isToday ? now : selectedDate.date,
      selectedDate.isToday
    );
    lastRenderedOpenMicNextId = nextMic ? nextMic.id : null;
    const minutesNow = getSeattleNow(now).minutesSinceMidnight;
    lastRenderedOpenMicClockKey = selectedDate.isToday ? getOpenMicClockKey(todays, minutesNow) : '';
    activeOpenMicId = nextMic ? nextMic.id : null;
    const selectedSeattleDate = getSeattleNow(selectedDate.date);
    // A skipped holiday still earns a visible card, even when the mic has
    // showWhenInactive turned off. It is never counted with today's mics.
    const holidayOffMics = selectedHoliday
      ? allMics.filter((mic) => getOpenMicHolidayStatus(mic, selectedDate.date) === 'off')
      : [];
    const holidayOffIds = new Set(holidayOffMics.map((mic) => mic.id));
    const upcomingPreviews = allMics
      .filter((mic) => openMicIsPreviewCandidateForDate(mic, selectedSeattleDate))
      .filter((mic) => !holidayOffIds.has(mic.id))
      .map((mic) => ({
        mic,
        date: getNextOpenMicOccurrenceDate(mic, selectedDate.date),
        isUnconfirmed: openMicIsUnconfirmedForDate(mic, selectedSeattleDate)
      }))
      // An unconfirmed preview still earns a card when there is no next date,
      // because the venue simply has not posted that far ahead.
      .filter(({ date, isUnconfirmed }) => Boolean(date) || isUnconfirmed)
      .sort((a, b) => {
        const timeA = a.date ? a.date.getTime() : Number.POSITIVE_INFINITY;
        const timeB = b.date ? b.date.getTime() : Number.POSITIVE_INFINITY;
        return timeA - timeB;
      });
    openMicMapDayLabel.textContent = dayName;

    // Render sidebar with chronologically sorted order
    renderOpenMicTonightPanel(todays, nextMic, lastMic);
    const { todays: everyTodays } = selectOpenMicsForSeattleDate(
      everyMic,
      selectedDate.isToday ? now : selectedDate.date,
      selectedDate.isToday
    );
    updateOpenMicTypeCounts(countOpenMicsByCategory(everyTodays));
    refreshOpenMicActiveHighlight();

    if (todays.length === 0 && upcomingPreviews.length === 0 && holidayOffMics.length === 0) {
      const dayPhrase = selectedDate.isToday ? 'today' : 'this day';
      openMicMapStatus.textContent = selectedOpenMicType === 'all'
        ? `No open mics listed for ${dayPhrase}.`
        : `No matching open mics for ${dayPhrase}. Try clearing the type filter.`;
      openMicMapStatus.hidden = false;
      return;
    }

    if (selectedDate.isToday && !todays.some((mic) => (mic.startMinutes ?? mic.signupMinutes ?? 9999) > minutesNow)) {
      openMicMapStatus.textContent = 'No more mics start today.';
      openMicMapStatus.hidden = false;
    }

    const holidayOffCards = holidayOffMics.map((mic) => ({
      mic,
      upcomingDate: getNextOpenMicOccurrenceDate(mic, selectedDate.date),
      isUnconfirmed: false
    }));
    const offEntries = [
      ...upcomingPreviews.map(({ mic, date, isUnconfirmed }) => ({
        mic,
        upcomingDate: date,
        isUnconfirmed,
        holidayName: null
      })),
      ...holidayOffCards.map(({ mic, upcomingDate }) => ({
        mic,
        upcomingDate,
        isUnconfirmed: false,
        holidayName: selectedHoliday.name
      }))
    ];

    if (!selectedDate.isToday && todays.length === 0 && offEntries.length > 0) {
      openMicMapStatus.textContent = 'No open mics are on this day.';
      openMicMapStatus.hidden = false;
    }

    // Full cards are only the mics actually on for the selected day. Everything
    // else collapses into the off group below them.
    const cardsToRender = todays
      .map((mic) => ({ mic, upcomingDate: null, isUnconfirmed: false }))
      .sort((a, b) => {
        const timeA = a.mic.startMinutes ?? a.mic.signupMinutes ?? 9999;
        const timeB = b.mic.startMinutes ?? b.mic.signupMinutes ?? 9999;
        if (timeA !== timeB) return timeA - timeB;
        return a.mic.name.localeCompare(b.mic.name);
      });

    const buildDayCard = (mic) => renderOpenMicCard(
      mic,
      Boolean(nextMic && mic.id === nextMic.id),
      selectedDate.isToday,
      selectedDate.isToday ? minutesNow : null,
      null,
      selectedDate.date,
      false
    );
    if (selectedDate.isToday) {
      appendOpenMicClockSections(openMicMapList, groupOpenMicsByClock(todays, minutesNow), buildDayCard);
    } else {
      cardsToRender.forEach(({ mic }) => openMicMapList.append(buildDayCard(mic)));
    }

    if (offEntries.length > 0) {
      openMicMapList.append(renderOpenMicOffGroup(offEntries, {
        isToday: selectedDate.isToday,
        selectedDate: selectedDate.date,
        now
      }));
    }
  } catch (err) {
    if (renderToken !== openMicMapRenderToken) return;
    resetOpenMicSearchChrome();
    console.error('Unable to load open mic listings:', err);
    openMicMapList.replaceChildren();
    renderOpenMicTonightPanel([], null, null);
    openMicMapStatus.textContent = 'Open mic listings are temporarily unavailable.';
    openMicMapStatus.hidden = false;
  }
}

// Keep the "Next Open Mic" highlight in sync with the clock while the map
// view is open. Only re-render when the computed next mic changes, so a
// user's manually selected card isn't reset every minute.
window.setInterval(async () => {
  const tick = getSeattleNow(new Date());
  document.querySelectorAll('.open-mic-countdown').forEach((countdown) => {
    if (countdown.dataset.day !== tick.dayName) {
      countdown.remove();
      return;
    }
    const start = Number(countdown.dataset.start);
    countdown.textContent = formatOpenMicCountdown(start, tick.minutesSinceMidnight);
    countdown.classList.toggle('open-mic-countdown--started', start < tick.minutesSinceMidnight);
  });
  if (openMicMapSection.hidden) return;
  const now = new Date();
  const seattleNow = getSeattleNow(now);
  if (!selectedOpenMicDayName || selectedOpenMicDayName !== seattleNow.dayName) return;
  try {
    const allMics = filterOpenMicsByType(await loadOpenMicData(), selectedOpenMicType);
    const { todays, nextMic } = selectOpenMicsForSeattleDate(allMics, now, true);
    const nextId = nextMic ? nextMic.id : null;
    const clockKey = getOpenMicClockKey(todays, seattleNow.minutesSinceMidnight);
    if (nextId !== lastRenderedOpenMicNextId || clockKey !== lastRenderedOpenMicClockKey) renderOpenMicMapView();
  } catch {
    // Data unavailable; the main render path already surfaces this error.
  }
}, 60 * 1000);

function getSeattleScheduleMode(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const hoursSinceMidnight = Number(values.hour) % 24;
  const minutesSinceMidnight = hoursSinceMidnight * 60 + Number(values.minute);

  if (values.weekday === 'Fri' && minutesSinceMidnight >= 6 * 60 && minutesSinceMidnight < 21 * 60 + 40) {
    return 'lineup';
  }
  return 'signup';
}

function getSeattleWeekdayAndMinutes(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const minutesSinceMidnight = (Number(values.hour) % 24) * 60 + Number(values.minute);
  return { weekday: values.weekday, minutesSinceMidnight };
}

function isSignupRequestWindowOpen(date = new Date()) {
  const { weekday, minutesSinceMidnight } = getSeattleWeekdayAndMinutes(date);
  if (weekday === 'Thu' && minutesSinceMidnight >= SIGNUP_CLOSE_MINUTES) return false;
  if (weekday === 'Fri' && minutesSinceMidnight < SIGNUP_REOPEN_MINUTES) return false;
  return true;
}

function minutesUntilSignupReopen(date = new Date()) {
  const { weekday, minutesSinceMidnight } = getSeattleWeekdayAndMinutes(date);
  const daysUntilFriday = (SIGNUP_WEEKDAYS.indexOf('Fri') - SIGNUP_WEEKDAYS.indexOf(weekday) + 7) % 7;
  return daysUntilFriday * 1440 + (SIGNUP_REOPEN_MINUTES - minutesSinceMidnight);
}

function isHalloweenTakeoverActive(date = new Date()) {
  return date >= HALLOWEEN_TAKEOVER_STARTS_AT && date < HALLOWEEN_TAKEOVER_ENDS_AT;
}

// During Halloween week the regular sign-up form is swapped for a notice with
// a button into the Halloween contest sign-up.
function applyHalloweenTakeover(now) {
  const takeover = isHalloweenTakeoverActive(now);
  const notice = document.getElementById('halloweenTakeoverCard');
  const intro = document.getElementById('signupIntro');
  // The paused ?signup=1 link shows only the maintenance notice, never the Halloween card.
  if (notice) notice.hidden = !takeover || signupRequested;
  if (intro) intro.hidden = takeover;
  if (signupWindowStatus) signupWindowStatus.style.display = takeover ? 'none' : '';
  if (signupCard) signupCard.hidden = takeover;
  return takeover;
}

function updateSignupWindowStatus() {
  if (!signupWindowStatus || !signupWindowStatusText) return;

  const now = new Date();
  if (applyHalloweenTakeover(now)) {
    signupWindowIsOpen = false;
    return;
  }
  signupWindowIsOpen = isSignupRequestWindowOpen(now);

  signupWindowStatus.classList.remove('signup-window-status--open', 'signup-window-status--closed');

  if (signupWindowIsOpen) {
    signupWindowStatus.classList.add('signup-window-status--open');
    signupWindowStatusText.textContent = 'Requests Open — Closes Thu 10 PM';
  } else {
    signupWindowStatus.classList.add('signup-window-status--closed');
    signupWindowStatusText.textContent = 'Sign Up Requests Closed — Reopens After Friday’s Show';
  }

  if (!signupSubmissionInFlight) {
    submitButton.disabled = !signupWindowIsOpen;
    submitButton.textContent = signupWindowIsOpen ? 'Submit & Verify Email' : 'Requests Closed';
  }
}

function prioritizeVerificationView() {
  if (verificationTabRequested) {
    enterStandaloneVerificationMode();
  }
}

function formatSetLength(value) {
  if (value == null || String(value).trim() === '') return '—';
  const text = String(value).trim();
  return /^\d+(?:\.\d+)?$/.test(text) ? `${text} MIN` : text.toUpperCase();
}

function formatStartTime(value) {
  if (value == null || String(value).trim() === '') return '—';
  const text = String(value).trim();
  const timeMatch = text.match(/^(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/);
  if (!timeMatch) return text;

  const hours = Number(timeMatch[1]);
  if (hours > 23) return text;
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${timeMatch[2]} ${suffix}`;
}

function renderLineup(rows) {
  lineupRows.replaceChildren();

  rows.forEach((performer) => {
    const row = document.createElement('div');
    row.className = 'lineup-row';

    const name = document.createElement('div');
    name.className = 'lineup-row__name';
    name.textContent = performer.name || 'TBA';

    const setLength = document.createElement('div');
    setLength.className = 'lineup-row__set';
    setLength.textContent = formatSetLength(performer.set_length);

    const startTime = document.createElement('div');
    startTime.className = 'lineup-row__time';
    startTime.textContent = formatStartTime(performer.start_time);

    row.append(name, setLength, startTime);
    lineupRows.append(row);
  });
}

const LINEUP_SHEET_ID = '1CiqV18PMOPVienqn4HrqMVuMkxXX4bDJd08HATQk8gU';
const LINEUP_SHEET_NAME = 'Intake & Contacts';

async function fetchLineupFromSheet() {
  const url = `https://docs.google.com/spreadsheets/d/${LINEUP_SHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(LINEUP_SHEET_NAME)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Sheet request failed (${response.status})`);

  const text = await response.text();
  const jsonMatch = text.match(/setResponse\(([\s\S]*)\);?\s*$/);
  if (!jsonMatch) throw new Error('Unexpected sheet response format');

  const payload = JSON.parse(jsonMatch[1]);
  if (payload.status !== 'ok') throw new Error('Sheet query returned an error');

  const cellText = (row, index) => {
    if (index < 0 || !row) return '';
    const cell = row.c?.[index];
    if (!cell) return '';
    if (cell.f != null && String(cell.f).trim() !== '') return String(cell.f).trim();
    if (cell.v != null) return String(cell.v).trim();
    return '';
  };

  const cols = payload.table.cols.map((col) => (col.label || '').trim().toUpperCase());
  let nameIndex = cols.indexOf('NAME');
  let setIndex = cols.indexOf('SET') !== -1 ? cols.indexOf('SET') : cols.indexOf('LENGTH');
  let timeIndex = cols.indexOf('TIME');
  let dataRows = payload.table.rows;

  if (nameIndex === -1) {
    // Google Sheets didn't auto-detect a header row for this tab (blank header
    // cells break its heuristic), so the header text ends up in the first data row.
    const headerRow = payload.table.rows[0];
    const headerCells = (headerRow?.c || []).map((_, i) => cellText(headerRow, i).toUpperCase());
    nameIndex = headerCells.indexOf('NAME');
    setIndex = headerCells.indexOf('SET') !== -1 ? headerCells.indexOf('SET') : headerCells.indexOf('LENGTH');
    timeIndex = headerCells.indexOf('TIME');
    dataRows = payload.table.rows.slice(1);

    if (nameIndex === -1) nameIndex = 0;
    if (setIndex === -1) setIndex = nameIndex + 1;
    if (timeIndex === -1) timeIndex = nameIndex + 2;
  }

  return dataRows
    .map((row) => ({
      name: cellText(row, nameIndex),
      set_length: cellText(row, setIndex),
      start_time: cellText(row, timeIndex),
    }))
    .filter((entry) => entry.name !== '');
}

async function loadLineup() {
  if (verificationTabRequested) return;

  showLineupView();
  lineupRows.replaceChildren();
  lineupStatus.hidden = false;
  lineupStatus.textContent = "Loading tonight's lineup...";
  lineupStatus.closest('.lineup-board').setAttribute('aria-busy', 'true');

  let data = null;
  let error = null;
  try {
    data = await fetchLineupFromSheet();
  } catch (err) {
    error = err;
  }

  if (verificationTabRequested) return;

  if (error) {
    console.error('Unable to load lineup:', error);
    lineupStatus.textContent = 'The lineup could not be loaded. Please refresh the page.';
  } else if (!data?.length) {
    lineupStatus.textContent = "Tonight's lineup has not been posted yet.";
  } else {
    renderLineup(data);
    lineupStatus.hidden = true;
  }

  lineupStatus.closest('.lineup-board').setAttribute('aria-busy', 'false');
}

function showFormMessage(message, isError = false) {
  formMessage.textContent = message;
  formMessage.className = `text-center text-sm ${isError ? 'text-red-400' : 'text-emerald-400'}`;
}

function closeInstagramInfo() {
  instagramInfoTooltip.classList.add('hidden');
  instagramInfoButton.setAttribute('aria-expanded', 'false');
}

instagramInfoButton.addEventListener('click', (event) => {
  event.stopPropagation();
  const isOpen = instagramInfoButton.getAttribute('aria-expanded') === 'true';
  instagramInfoTooltip.classList.toggle('hidden', isOpen);
  instagramInfoButton.setAttribute('aria-expanded', String(!isOpen));
});

document.addEventListener('click', (event) => {
  if (!instagramInfoTooltip.contains(event.target)) closeInstagramInfo();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeInstagramInfo();
});

emailInput.addEventListener('input', () => {
  formMessage.textContent = '';
  formMessage.classList.add('hidden');
});

halloweenEmailInput.addEventListener('input', () => {
  halloweenFormMessage.textContent = '';
  halloweenFormMessage.classList.add('hidden');
});

signupForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!signupForm.reportValidity()) return;
  if (!signupWindowIsOpen) {
    showFormMessage('Requests for this week have closed. Check back after Friday’s show.', true);
    return;
  }
  if (!supabaseClient) {
    showFormMessage('Add your Supabase URL and anon key in index.html before submitting.', true);
    return;
  }

  const name = document.getElementById('name').value.trim();
  const email = emailInput.value.trim().toLowerCase();
  const phone = document.getElementById('phone')?.value.trim() || '';
  const instagram = document.getElementById('instagram')?.value.trim() || '@n/a';
  const slot_type = document.getElementById('slotType')?.value || 'First Available';
  const performedBefore = new FormData(signupForm).get('performed_before') === 'true';

  signupSubmissionInFlight = true;
  submitButton.disabled = true;
  submitButton.textContent = 'Sending Verification…';
  formMessage.classList.add('hidden');

  const { data: hasActiveVerifiedSignup, error: duplicateCheckError } = await supabaseClient.rpc(
    'has_active_verified_signup',
    { p_email: email }
  );

  if (duplicateCheckError) {
    console.error('Unable to check for an existing verified sign-up:', duplicateCheckError);
    showFormMessage('Could not check this email address. Please try again.', true);
    signupSubmissionInFlight = false;
    submitButton.disabled = false;
    submitButton.textContent = 'Submit & Verify Email';
    return;
  }

  if (typeof hasActiveVerifiedSignup !== 'boolean') {
    console.error('Unable to check for an existing verified sign-up: RPC returned an invalid response.');
    showFormMessage('Could not check this email address. Please try again.', true);
    signupSubmissionInFlight = false;
    submitButton.disabled = false;
    submitButton.textContent = 'Submit & Verify Email';
    return;
  }

  if (hasActiveVerifiedSignup === true) {
    showFormMessage('An account has already been verified with this email address. Please use a different email to continue.', true);
    signupSubmissionInFlight = false;
    submitButton.disabled = false;
    submitButton.textContent = 'Submit & Verify Email';
    return;
  }

  const signupRecord = {
    name,
    email,
    phone: phone || 'N/A',
    instagram: instagram || '@n/a',
    performed_before: performedBefore,
    no_show_agreement: true,
    guarantee_agreement: true,
    slot_type,
    is_verified: false
  };

  const { data: insertedSignup, error: insertError } = await supabaseClient
    .from('signups')
    .insert([signupRecord])
    .select('id')
    .single();

  if (insertError) {
    console.error('Unable to save sign-up:', insertError);
    showFormMessage(`Could not save your submission: ${insertError.message}`, true);
    signupSubmissionInFlight = false;
    submitButton.disabled = false;
    submitButton.textContent = 'Submit & Verify Email';
    return;
  }

  if (insertedSignup?.id == null) {
    console.error('Unable to save sign-up: no signup ID was returned.');
    showFormMessage('Could not save your submission. Please try again.', true);
    signupSubmissionInFlight = false;
    submitButton.disabled = false;
    submitButton.textContent = 'Submit & Verify Email';
    return;
  }

  const { error: authError } = await supabaseClient.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: buildVerifyRedirectUrl('friday') }
  });

  if (authError) {
    console.error('Unable to send magic link:', authError);
    showFormMessage(`Your submission was saved, but the verification email could not be sent: ${authError.message}`, true);
    signupSubmissionInFlight = false;
    submitButton.disabled = false;
    submitButton.textContent = 'Submit & Verify Email';
    return;
  }

  signupForm.reset();
  signupCard.classList.add('hidden');
  verificationSentCard.classList.remove('hidden');
  signupSubmissionInFlight = false;
  submitButton.disabled = false;
  submitButton.textContent = 'Submit & Verify Email';
});

// --- Halloween Costume Contest sign-up ---
// Same shape as the Friday form above (insert -> signInWithOtp -> claim on
// the /?verify=1&kind=halloween redirect), but against its own table and its
// own open/closed gate. Submissions are closed until is_halloween_signups_open()
// returns true — flip that by updating the app_settings row it reads
// (see supabase/migrations/20260918000000_halloween_costume_contest_signups.sql).
// The whole form is disabled client-side while closed, and the database
// rejects any insert attempted anyway (belt-and-suspenders against someone
// bypassing the disabled UI in devtools).
const HALLOWEEN_CLOSED_BANNER_TEXT = 'Sign Ups Not Open Yet — Check Back Soon';
const HALLOWEEN_OPEN_BANNER_TEXT = 'Sign Up Requests Open — Closes Thursday, October 29 at 12:00 PM';
const HALLOWEEN_CLOSED_BUTTON_TEXT = 'Sign Ups Opening Soon';
const HALLOWEEN_OPEN_BUTTON_TEXT = 'Submit & Verify Email';

let halloweenSignupsOpen = false;
let halloweenSubmissionInFlight = false;

const halloweenTakeoverContinue = document.getElementById('halloweenTakeoverContinue');
if (halloweenTakeoverContinue) {
  halloweenTakeoverContinue.addEventListener('click', () => {
    setActiveNav('halloween');
    showHalloweenView();
    refreshHalloweenSignupsOpen();
  });
}

function showHalloweenFormMessage(message, isError = false) {
  halloweenFormMessage.textContent = message;
  halloweenFormMessage.className = `text-center text-sm ${isError ? 'text-red-400' : 'text-emerald-400'}`;
}

function setHalloweenFormEnabled(isOpen) {
  if (!halloweenForm) return;
  halloweenForm.querySelectorAll('input').forEach((input) => {
    input.disabled = !isOpen;
  });
  if (halloweenSubmissionInFlight) return;
  halloweenSubmitButton.disabled = !isOpen;
  halloweenSubmitButton.textContent = isOpen ? HALLOWEEN_OPEN_BUTTON_TEXT : HALLOWEEN_CLOSED_BUTTON_TEXT;
}

function renderHalloweenWindowStatus() {
  if (!halloweenWindowStatus || !halloweenWindowStatusText) return;

  halloweenWindowStatus.classList.remove('signup-window-status--open', 'signup-window-status--pending');

  if (halloweenSignupsOpen) {
    halloweenWindowStatus.classList.add('signup-window-status--open');
    halloweenWindowStatusText.textContent = HALLOWEEN_OPEN_BANNER_TEXT;
  } else {
    halloweenWindowStatus.classList.add('signup-window-status--pending');
    halloweenWindowStatusText.textContent = HALLOWEEN_CLOSED_BANNER_TEXT;
  }

  setHalloweenFormEnabled(halloweenSignupsOpen);
}

async function refreshHalloweenSignupsOpen() {
  if (!supabaseClient) return;
  try {
    const { data, error } = await supabaseClient.rpc('is_halloween_signups_open');
    if (error) throw error;
    halloweenSignupsOpen = data === true;
  } catch (err) {
    console.error('Unable to check the Halloween sign-up status:', err);
    halloweenSignupsOpen = false;
  }
  renderHalloweenWindowStatus();
}

function resetHalloweenSubmitState() {
  halloweenSubmissionInFlight = false;
  setHalloweenFormEnabled(halloweenSignupsOpen);
}

halloweenForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!halloweenForm.reportValidity()) return;
  if (!halloweenSignupsOpen) {
    showHalloweenFormMessage('Sign ups are not open yet.', true);
    return;
  }
  if (!supabaseClient) {
    showHalloweenFormMessage('Add your Supabase URL and anon key in index.html before submitting.', true);
    return;
  }

  const name = document.getElementById('halloweenName').value.trim();
  const email = halloweenEmailInput.value.trim().toLowerCase();
  const instagram = document.getElementById('halloweenInstagram')?.value.trim() || '@n/a';
  const costume = document.getElementById('halloweenCostume').value.trim();

  halloweenSubmissionInFlight = true;
  halloweenSubmitButton.disabled = true;
  halloweenSubmitButton.textContent = 'Sending Verification…';
  halloweenFormMessage.classList.add('hidden');

  const { data: hasActiveVerifiedSignup, error: duplicateCheckError } = await supabaseClient.rpc(
    'has_active_verified_halloween_signup',
    { p_email: email }
  );

  if (duplicateCheckError || typeof hasActiveVerifiedSignup !== 'boolean') {
    console.error('Unable to check for an existing verified sign-up:', duplicateCheckError);
    showHalloweenFormMessage('Could not check this email address. Please try again.', true);
    resetHalloweenSubmitState();
    return;
  }

  if (hasActiveVerifiedSignup === true) {
    showHalloweenFormMessage('An account has already been verified with this email address. Please use a different email to continue.', true);
    resetHalloweenSubmitState();
    return;
  }

  const signupRecord = {
    name,
    email,
    instagram: instagram || '@n/a',
    costume,
    costume_agreement: true,
    // The vote and no-show checkboxes were removed from the form; both columns are still NOT NULL.
    vote_agreement: false,
    no_show_agreement: false,
    guarantee_agreement: true,
    is_verified: false
  };

  // No .select() here: halloween_signups only grants INSERT to the anon key
  // (see 20260918000000_halloween_costume_contest_signups.sql), and asking
  // PostgREST to return the new row needs SELECT, which failed every
  // submission with "permission denied for table halloween_signups".
  const { error: insertError } = await supabaseClient
    .from('halloween_signups')
    .insert([signupRecord]);

  if (insertError) {
    console.error('Unable to save sign-up:', insertError);
    showHalloweenFormMessage(`Could not save your submission: ${insertError.message}`, true);
    resetHalloweenSubmitState();
    return;
  }

  const { error: authError } = await supabaseClient.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: buildVerifyRedirectUrl('halloween') }
  });

  if (authError) {
    console.error('Unable to send magic link:', authError);
    showHalloweenFormMessage(`Your submission was saved, but the verification email could not be sent: ${authError.message}`, true);
    resetHalloweenSubmitState();
    return;
  }

  halloweenForm.reset();
  halloweenSignupCard.classList.add('hidden');
  halloweenVerificationSentCard.classList.remove('hidden');
  resetHalloweenSubmitState();
});

async function verifyPendingSignup(session) {
  if (!verificationTabRequested) return;
  const userEmail = session?.user?.email;
  if (!userEmail || !supabaseClient || verificationInProgress || verificationHandled) return;

  enterStandaloneVerificationMode();
  verificationInProgress = true;

  const claimRpc = verificationKind === 'halloween' ? 'claim_pending_halloween_signup' : 'claim_pending_signup';

  try {
    const { data: claimSucceeded, error: claimError } = await supabaseClient.rpc(claimRpc);

    if (claimError) {
      console.error('Unable to claim verified sign-up:', claimError);
      verificationLoadingCard.classList.add('hidden');
      verificationErrorCard.classList.remove('hidden');
      if (claimError.message) {
        verificationErrorMessage.textContent = claimError.message;
      }
      return;
    }

    console.log('Claim pending signup succeeded:', claimSucceeded === true);

    if (claimSucceeded !== true) {
      console.error('Unable to claim verified sign-up: RPC returned false.');
      verificationLoadingCard.classList.add('hidden');
      verificationErrorCard.classList.remove('hidden');
      return;
    }

    verificationHandled = true;
    verificationLoadingCard.classList.add('hidden');
    verificationErrorCard.classList.add('hidden');
    renderVerificationSuccess(verificationKind);
    await supabaseClient.auth.signOut();
  } catch (err) {
    console.error('Unexpected error during verification:', err);
    verificationLoadingCard.classList.add('hidden');
    verificationErrorCard.classList.remove('hidden');
  } finally {
    verificationInProgress = false;
  }
}

// Fills in and shows the "Email Verified!" card for the form the link came
// from. The Halloween version swaps the green for candle-orange (see
// .verify-card--halloween in style.css) and restates the contest rules so the
// comic knows what they just entered.
const VERIFICATION_SUCCESS_COPY = {
  friday: {
    eyebrow: 'Stagetime PNW',
    title: 'Email Verified!',
    lead: 'Your request has been successfully received.',
    detail: "We'll notify you if you're selected for this Friday's lineup.",
    closing: 'You may now close this tab.'
  },
  halloween: {
    eyebrow: '\u{1F383} Halloween Costume Contest',
    title: 'Your Costume Is In!',
    lead: 'Your entry has been received for Friday, October 30 at the Rickshaw Lounge.',
    detail: "We'll email you if you're selected.",
    closing: 'Start planning your costume \u2014 you may now close this tab.'
  }
};

function renderVerificationSuccess(kind) {
  const copy = VERIFICATION_SUCCESS_COPY[kind] || VERIFICATION_SUCCESS_COPY.friday;
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.classList.toggle('hidden', !text);
  };
  setText('verificationSuccessEyebrow', copy.eyebrow);
  setText('verificationSuccessTitle', copy.title);
  setText('verificationSuccessLead', copy.lead);
  setText('verificationSuccessDetail', copy.detail);
  setText('verificationSuccessClosing', copy.closing);
  verificationSuccessCard.classList.toggle('verify-card--halloween', kind === 'halloween');
  verificationSuccessCard.classList.remove('hidden');
}

// --- Submit Your Open Mic form (internally: the "addmic" view, /add-mic) ---
// Hosts submit a mic; the submission is stored in Supabase
// (public.open_mic_submissions) with a `record` already shaped like an
// entry in data/open-mics.json. Review and publish it in the admin panel,
// which geocodes the address and copies the record into
// public.published_open_mics.
const ADD_MIC_FLYER_BUCKET = 'open-mic-flyers';
const ADD_MIC_FLYER_MAX_BYTES = 10 * 1024 * 1024;
const ADD_MIC_ORDINALS = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th', '-1': 'Last' };
const ADD_MIC_TYPE_LABELS = {
  comedy: 'Comedy',
  music: 'Music Mic',
  variety: 'Variety / Mix Mic / Anything is allowed',
  improv: 'Improv Comedy'
};
const ADD_MIC_AGE_LABELS = { 21: '21+', 18: '18+', all: 'All Ages' };
const ADD_MIC_GROUP_RULES = [
  { name: 'days' },
  { name: 'frequency' },
  { name: 'monthlyWeeks', when: () => getAddMicRadio('frequency') === 'monthly' },
  { name: 'signupType' },
  { name: 'micType' },
  { name: 'age' },
  { name: 'price' }
];

const addMicForm = document.getElementById('addMicForm');
const addMicFormWrap = document.getElementById('addMicFormWrap');
const addMicSubmitButton = document.getElementById('addMicSubmitButton');
const addMicFormMessage = document.getElementById('addMicFormMessage');
const addMicSuccessCard = document.getElementById('addMicSuccessCard');
const addMicSuccessTitle = document.getElementById('addMicSuccessTitle');
const addMicSuccessName = document.getElementById('addMicSuccessName');
const addMicSuccessMic = document.getElementById('addMicSuccessMic');
const addMicSuccessFlyerNote = document.getElementById('addMicSuccessFlyerNote');
const addMicSubmitAnother = document.getElementById('addMicSubmitAnother');
const addMicBackToList = document.getElementById('addMicBackToList');
const addMicMonthlyWeeks = document.getElementById('addMicMonthlyWeeks');
const addMicBiweeklyAnchor = document.getElementById('addMicBiweeklyAnchor');
const addMicAnchorDate = document.getElementById('addMicAnchorDate');
const addMicAnchorWarning = document.getElementById('addMicAnchorWarning');
const addMicSignupTime = document.getElementById('addMicSignupTime');
const addMicSignupRequiredMark = document.getElementById('addMicSignupRequiredMark');
const addMicSignupOptionalMark = document.getElementById('addMicSignupOptionalMark');
const addMicOnlineLinkWrap = document.getElementById('addMicOnlineLinkWrap');
const addMicWebSignup = document.getElementById('addMicWebSignup');
const addMicTypeOtherWrap = document.getElementById('addMicTypeOtherWrap');
const addMicTypeOther = document.getElementById('addMicTypeOther');
const addMicCoverAmountWrap = document.getElementById('addMicCoverAmountWrap');
const addMicCoverAmount = document.getElementById('addMicCoverAmount');
const addMicDropzone = document.getElementById('addMicDropzone');
const addMicDropzoneIdle = document.getElementById('addMicDropzoneIdle');
const addMicFlyerInput = document.getElementById('addMicFlyer');
const addMicFlyerThumb = document.getElementById('addMicFlyerThumb');
const addMicFlyerThumbFallback = document.getElementById('addMicFlyerThumbFallback');
const addMicFlyerName = document.getElementById('addMicFlyerName');
const addMicFlyerSize = document.getElementById('addMicFlyerSize');
const addMicFlyerRemove = document.getElementById('addMicFlyerRemove');
const addMicFlyerError = document.getElementById('addMicFlyerError');
const addMicPreviewTargets = [
  document.getElementById('addMicPreviewDesktop'),
  document.getElementById('addMicPreviewMobile')
].filter(Boolean);

let addMicFlyerFile = null;
let addMicFlyerObjectUrl = null;
let addMicSubmissionInFlight = false;
let addMicAttemptedSubmit = false;
let addMicPreviewFrame = null;

function addMicFormValue(name) {
  const field = addMicForm.elements[name];
  if (!field || field instanceof RadioNodeList) return '';
  return String(field.value ?? '').trim();
}

function getAddMicChecked(name) {
  return [...addMicForm.querySelectorAll(`input[name="${name}"]:checked`)].map((input) => input.value);
}

function getAddMicRadio(name) {
  return getAddMicChecked(name)[0] || '';
}

// "19:30" -> "7:30pm", "19:00" -> "7pm" (the timeSignupStart shorthand used in the JSON)
function formatTimeInputShort(value) {
  const match = /^(\d{1,2}):(\d{2})/.exec(String(value || '').trim());
  if (!match) return '';
  const hour24 = Number(match[1]);
  const minute = match[2];
  const suffix = hour24 >= 12 ? 'pm' : 'am';
  const hour12 = hour24 % 12 || 12;
  return minute === '00' ? `${hour12}${suffix}` : `${hour12}:${minute}${suffix}`;
}

// "19:30" -> "7:30 PM"
function formatTimeInputLong(value) {
  const minutes = parseTimeStringToMinutes(String(value || '').trim());
  return minutes === null ? '' : formatMinutesToClock(minutes);
}

function joinNaturally(items) {
  if (items.length <= 1) return items[0] || '';
  return `${items.slice(0, -1).join(', ')} & ${items[items.length - 1]}`;
}

function slugifyAddMic(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Accepts "@handle", "instagram.com/handle", "venue.com" or a full URL and
// returns an https:// URL (the cards only link http(s) values).
function normalizeAddMicUrl(value, { instagramHandles = false } = {}) {
  const text = String(value || '').trim();
  if (!text) return '';
  if (/^https?:\/\//i.test(text)) return text;
  if (/^@/.test(text)) {
    const handle = text.slice(1).replace(/[^a-z0-9._]/gi, '');
    return handle ? `https://www.instagram.com/${handle}/` : '';
  }
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(text)) return `https://${text}`;
  if (instagramHandles && /^[a-z0-9._]{1,30}$/i.test(text)) return `https://www.instagram.com/${text}/`;
  return '';
}

function formatCoverAmount(value) {
  const text = String(value || '').trim();
  if (!text) return 'Cover charge';
  return /^\d+(\.\d{1,2})?$/.test(text) ? `$${text}` : text;
}

function buildAddMicRecord() {
  const name = addMicFormValue('micName');
  const venue = addMicFormValue('venue');
  const street = addMicFormValue('street');
  const city = addMicFormValue('city');
  const state = addMicFormValue('state');
  const zip = addMicFormValue('zip');
  // Only compose an address once there's a street or city, so the live
  // preview doesn't show a lone "WA" before anyone types.
  const location = (street || city)
    ? [street, city, [state, zip].filter(Boolean).join(' ')].filter(Boolean).join(', ')
    : '';

  const checkedDays = getAddMicChecked('days');
  const days = OPEN_MIC_DAY_NAMES.filter((day) => checkedDays.includes(day));
  const frequency = getAddMicRadio('frequency') || 'weekly';
  const monthlyWeeks = getAddMicChecked('monthlyWeeks')
    .map(Number)
    .filter((nth) => Number.isInteger(nth))
    .sort((a, b) => (a === -1 ? 99 : a) - (b === -1 ? 99 : b));
  const anchorDate = addMicFormValue('anchorDate');

  const signupType = getAddMicRadio('signupType') || 'in-person';
  const signupTime = addMicFormValue('signupTime');
  const startTime = addMicFormValue('startTime');
  const endTime = addMicFormValue('endTime');
  const webSignup = signupType === 'in-person' ? '' : normalizeAddMicUrl(addMicFormValue('webSignup'));

  const micTypeKey = getAddMicRadio('micType');
  const openMicType = micTypeKey === 'other'
    ? addMicFormValue('micTypeOther')
    : (ADD_MIC_TYPE_LABELS[micTypeKey] || '');
  const ageRequirement = ADD_MIC_AGE_LABELS[getAddMicRadio('age')] || '';
  const priceKey = getAddMicRadio('price') || 'free';
  const priceForTime = priceKey === 'purchase'
    ? 'Free; purchase required to perform'
    : priceKey === 'cover'
      ? formatCoverAmount(addMicFormValue('coverAmount'))
      : 'Free';

  const host = addMicFormValue('host');
  const contact = normalizeAddMicUrl(addMicFormValue('contact'), { instagramHandles: true });
  const website = normalizeAddMicUrl(addMicFormValue('website'));
  const rules = addMicFormValue('rules');
  const wheelchairAccessible = Boolean(addMicForm.elements.wheelchairAccessible?.checked);

  // Recurrence, matching the shapes already in data/open-mics.json.
  const dayText = joinNaturally(days);
  const weekday = days[0] || '';
  let recurrenceText = '';
  let recurrence = null;
  let showWhenInactive = false;
  if (days.length) {
    if (frequency === 'biweekly') {
      recurrenceText = `Every Other ${dayText}`;
      recurrence = { type: 'biweekly', weekday, ...(anchorDate ? { anchorDate } : {}) };
      showWhenInactive = true;
    } else if (frequency === 'monthly') {
      if (monthlyWeeks.length === 1) {
        const nth = monthlyWeeks[0];
        recurrenceText = nth === -1
          ? `Last ${dayText} of the Month`
          : `Every ${ADD_MIC_ORDINALS[nth]} ${dayText}`;
        recurrence = { type: 'monthly-nth-weekday', weekday, nth };
      } else if (monthlyWeeks.length > 1) {
        recurrenceText = `Every ${joinNaturally(monthlyWeeks.map((nth) => ADD_MIC_ORDINALS[nth]))} ${dayText}`;
        recurrence = { type: 'monthly-multiple-nth-weekdays', weekday, nth: monthlyWeeks };
      } else {
        recurrenceText = `Monthly · ${dayText}`;
      }
      showWhenInactive = true;
    } else {
      recurrenceText = `Every ${dayText}`;
      recurrence = { type: 'weekly', weekday };
    }
  }

  // "7pm/7:30pm-9pm" = signup / start - end
  const signupShort = formatTimeInputShort(signupTime);
  const startShort = formatTimeInputShort(startTime);
  const endShort = formatTimeInputShort(endTime);
  const signupPart = signupShort || (signupType === 'online' ? 'online' : '');
  const timeSignupStart = (signupPart || startShort)
    ? `${signupPart}/${startShort}${startShort && endShort ? `-${endShort}` : ''}`
    : '';

  const signupLong = formatTimeInputLong(signupTime);
  let signupDetails = addMicFormValue('signupDetails');
  if (!signupDetails) {
    if (signupType === 'online') {
      signupDetails = 'Sign up online in advance.';
    } else if (signupType === 'both') {
      signupDetails = signupLong
        ? `Sign up online in advance or in person at ${signupLong}.`
        : 'Sign up online in advance or in person.';
    } else if (signupLong) {
      signupDetails = `In-person signup starts at ${signupLong}.`;
    }
  }

  const record = {
    id: slugifyAddMic(`${venue || name} ${location}`),
    name,
    ...(venue ? { venue } : {}),
    location,
    timeSignupStart,
    signupType,
    ...(signupDetails ? { signupDetails } : {}),
    monday: days.includes('Monday') ? 'Yes' : 'no',
    tuesday: days.includes('Tuesday') ? 'Yes' : 'no',
    wednesday: days.includes('Wednesday') ? 'Yes' : 'no',
    thursday: days.includes('Thursday') ? 'Yes' : 'no',
    friday: days.includes('Friday') ? 'Yes' : 'no',
    saturday: days.includes('Saturday') ? 'Yes' : 'no',
    sunday: days.includes('Sunday') ? 'Yes' : 'no',
    priceForTime,
    openMicType,
    ageRequirement,
    requirementsInfo: rules,
    ...(host ? { host } : {}),
    ...(wheelchairAccessible ? { wheelchairAccessible: true } : {}),
    ...(contact ? { contact } : {}),
    ...(website ? { website } : {}),
    webSignup,
    ...(recurrenceText ? { recurrenceText } : {}),
    ...(recurrence ? { recurrence } : {}),
    ...(showWhenInactive ? { showWhenInactive: true } : {})
  };

  return {
    record,
    meta: { days, frequency, monthlyWeeks, anchorDate, signupType, signupTime, startTime, endTime }
  };
}

function renderAddMicPreview() {
  addMicPreviewFrame = null;
  if (!addMicPreviewTargets.length) return;
  const { record } = buildAddMicRecord();
  const isPlaceholder = !record.name;
  const mic = normalizeOpenMicRecord(isPlaceholder ? { ...record, name: 'Your Open Mic' } : record);

  addMicPreviewTargets.forEach((target) => {
    target.classList.toggle('addmic-preview--placeholder', isPlaceholder);
    if (!mic) {
      const empty = document.createElement('p');
      empty.className = 'addmic-preview-empty';
      empty.textContent = 'Start filling in the form and your listing will appear here.';
      target.replaceChildren(empty);
      return;
    }
    const card = renderOpenMicCard(mic, false, false, null, null, null);
    card.removeAttribute('id');
    card.classList.remove('cursor-pointer');
    // The list card highlights itself on click; keep the preview static.
    card.addEventListener('click', () => card.classList.remove('open-mic-card--active'));
    target.replaceChildren(card);
  });
}

function scheduleAddMicPreview() {
  if (!addMicForm || addMicPreviewFrame !== null) return;
  addMicPreviewFrame = window.requestAnimationFrame(renderAddMicPreview);
}

function updateAddMicAnchorWarning() {
  if (!addMicAnchorDate || !addMicAnchorWarning) return;
  const value = addMicAnchorDate.value;
  const days = getAddMicChecked('days');
  if (!value || addMicBiweeklyAnchor.hidden || !days.length) {
    addMicAnchorWarning.hidden = true;
    return;
  }
  const [year, month, day] = value.split('-').map(Number);
  const picked = new Date(year, month - 1, day);
  if (Number.isNaN(picked.getTime())) {
    addMicAnchorWarning.hidden = true;
    return;
  }
  const weekday = OPEN_MIC_CALENDAR_DAYS[picked.getDay()];
  if (days.includes(weekday)) {
    addMicAnchorWarning.hidden = true;
    return;
  }
  const formatted = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(picked);
  addMicAnchorWarning.textContent = `Heads up: ${formatted} is a ${weekday}, but you picked ${joinNaturally(days)}.`;
  addMicAnchorWarning.hidden = false;
}

function syncAddMicConditionalFields() {
  if (!addMicForm) return;
  const frequency = getAddMicRadio('frequency');
  addMicMonthlyWeeks.hidden = frequency !== 'monthly';
  addMicBiweeklyAnchor.hidden = frequency !== 'biweekly';
  addMicAnchorDate.required = frequency === 'biweekly';

  const signupType = getAddMicRadio('signupType');
  const needsLink = signupType === 'online' || signupType === 'both';
  addMicOnlineLinkWrap.hidden = !needsLink;
  addMicWebSignup.required = needsLink;
  const signupTimeRequired = signupType !== 'online';
  addMicSignupTime.required = signupTimeRequired;
  addMicSignupRequiredMark.hidden = !signupTimeRequired;
  addMicSignupOptionalMark.hidden = signupTimeRequired;

  const micType = getAddMicRadio('micType');
  addMicTypeOtherWrap.hidden = micType !== 'other';
  addMicTypeOther.required = micType === 'other';

  const price = getAddMicRadio('price');
  addMicCoverAmountWrap.hidden = price !== 'cover';
  addMicCoverAmount.required = price === 'cover';

  updateAddMicAnchorWarning();
}

// Pill groups are custom controls, so they get custom required-checks.
function validateAddMicGroups() {
  let firstInvalid = null;
  ADD_MIC_GROUP_RULES.forEach((rule) => {
    const group = addMicForm.querySelector(`[data-addmic-group="${rule.name}"]`);
    if (!group) return;
    const applies = rule.when ? rule.when() : true;
    const invalid = applies && getAddMicChecked(rule.name).length === 0;
    group.classList.toggle('addmic-group--invalid', invalid);
    const error = group.querySelector('.addmic-error');
    if (error) error.hidden = !invalid;
    if (invalid && !firstInvalid) firstInvalid = group;
  });
  return firstInvalid;
}

function clearAddMicGroupErrors() {
  addMicForm.querySelectorAll('[data-addmic-group]').forEach((group) => {
    group.classList.remove('addmic-group--invalid');
    const error = group.querySelector('.addmic-error');
    if (error) error.hidden = true;
  });
}

function showAddMicMessage(message, isError = false) {
  addMicFormMessage.textContent = message;
  addMicFormMessage.className = `text-center text-sm font-semibold ${isError ? 'text-red-400' : 'text-[#00C805]'}`;
}

function hideAddMicMessage() {
  addMicFormMessage.textContent = '';
  addMicFormMessage.classList.add('hidden');
}

function setAddMicSubmitting(isSubmitting, label = 'Submit my mic') {
  addMicSubmissionInFlight = isSubmitting;
  addMicSubmitButton.disabled = isSubmitting;
  addMicSubmitButton.textContent = label;
}

function formatFileSize(bytes) {
  return bytes >= 1048576
    ? `${(bytes / 1048576).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function clearAddMicFlyer() {
  addMicFlyerFile = null;
  if (addMicFlyerObjectUrl) {
    URL.revokeObjectURL(addMicFlyerObjectUrl);
    addMicFlyerObjectUrl = null;
  }
  addMicFlyerInput.value = '';
  addMicFlyerThumb.removeAttribute('src');
  addMicFlyerThumb.classList.remove('hidden');
  addMicFlyerThumbFallback.classList.add('hidden');
  addMicDropzone.classList.remove('has-file');
  addMicDropzoneIdle.classList.remove('hidden');
  addMicFlyerRemove.classList.add('hidden');
}

function setAddMicFlyer(file) {
  addMicFlyerError.hidden = true;
  if (!file) {
    clearAddMicFlyer();
    return;
  }
  const looksLikeImage = /^image\//i.test(file.type) || /\.(jpe?g|png|webp|gif|heic|heif)$/i.test(file.name);
  if (!looksLikeImage) {
    clearAddMicFlyer();
    addMicFlyerError.textContent = 'Please choose an image file (JPG, PNG, WEBP, GIF or HEIC).';
    addMicFlyerError.hidden = false;
    return;
  }
  if (file.size > ADD_MIC_FLYER_MAX_BYTES) {
    clearAddMicFlyer();
    addMicFlyerError.textContent = 'That file is over 10 MB. Try a smaller export or a screenshot of the flyer.';
    addMicFlyerError.hidden = false;
    return;
  }
  if (addMicFlyerObjectUrl) URL.revokeObjectURL(addMicFlyerObjectUrl);
  addMicFlyerFile = file;
  addMicFlyerObjectUrl = URL.createObjectURL(file);
  addMicFlyerThumb.classList.remove('hidden');
  addMicFlyerThumbFallback.classList.add('hidden');
  addMicFlyerThumb.src = addMicFlyerObjectUrl;
  addMicFlyerName.textContent = file.name;
  addMicFlyerSize.textContent = formatFileSize(file.size);
  addMicDropzone.classList.add('has-file');
  addMicDropzoneIdle.classList.add('hidden');
  addMicFlyerRemove.classList.remove('hidden');
}

async function uploadAddMicFlyer(file, slug) {
  const extension = (file.name.split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const path = `${new Date().toISOString().slice(0, 10)}/${slug || 'open-mic'}-${Date.now().toString(36)}.${extension}`;
  const { error } = await supabaseClient.storage
    .from(ADD_MIC_FLYER_BUCKET)
    .upload(path, file, {
      contentType: file.type || undefined,
      upsert: false,
      cacheControl: '31536000'
    });
  if (error) throw error;
  const { data } = supabaseClient.storage.from(ADD_MIC_FLYER_BUCKET).getPublicUrl(path);
  return data?.publicUrl || null;
}

// supabase-js wraps non-2xx function responses; the useful message is in the body.
async function describeAddMicError(error, data) {
  if (data?.error) return data.error;
  if (!error) return 'unexpected response. Please try again.';
  try {
    const body = await error.context?.json?.();
    if (body?.error) return body.error;
  } catch {
    // Body wasn't JSON; fall through to the generic message.
  }
  return error.message || 'please try again.';
}

function showAddMicSuccess(submitterName, micName, flyerFailed) {
  addMicSuccessName.textContent = submitterName;
  addMicSuccessMic.textContent = micName;
  addMicSuccessFlyerNote.hidden = !flyerFailed;
  addMicFormWrap.hidden = true;
  addMicSuccessCard.classList.remove('hidden');
  addMicSuccessCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  addMicSuccessTitle.focus({ preventScroll: true });
}

function resetAddMicForm() {
  addMicForm.reset();
  clearAddMicFlyer();
  addMicFlyerError.hidden = true;
  addMicAttemptedSubmit = false;
  clearAddMicGroupErrors();
  hideAddMicMessage();
  setAddMicSubmitting(false);
  syncAddMicConditionalFields();
  scheduleAddMicPreview();
}

if (addMicForm) {
  addMicForm.addEventListener('input', () => {
    hideAddMicMessage();
    scheduleAddMicPreview();
  });

  addMicForm.addEventListener('change', () => {
    syncAddMicConditionalFields();
    if (addMicAttemptedSubmit) validateAddMicGroups();
    scheduleAddMicPreview();
  });

  addMicFlyerInput.addEventListener('change', () => setAddMicFlyer(addMicFlyerInput.files?.[0] || null));
  addMicFlyerRemove.addEventListener('click', () => {
    clearAddMicFlyer();
    addMicFlyerError.hidden = true;
  });
  addMicFlyerThumb.addEventListener('error', () => {
    // HEIC and friends won't render in most browsers; show a placeholder instead.
    if (!addMicFlyerFile) return;
    addMicFlyerThumb.classList.add('hidden');
    addMicFlyerThumbFallback.classList.remove('hidden');
  });
  ['dragenter', 'dragover'].forEach((type) => {
    addMicDropzone.addEventListener(type, (event) => {
      event.preventDefault();
      addMicDropzone.classList.add('is-dragover');
    });
  });
  ['dragleave', 'drop'].forEach((type) => {
    addMicDropzone.addEventListener(type, (event) => {
      event.preventDefault();
      addMicDropzone.classList.remove('is-dragover');
    });
  });
  addMicDropzone.addEventListener('drop', (event) => {
    const file = event.dataTransfer?.files?.[0];
    if (file) setAddMicFlyer(file);
  });

  addMicSubmitAnother.addEventListener('click', () => {
    resetAddMicForm();
    addMicSuccessCard.classList.add('hidden');
    addMicFormWrap.hidden = false;
    addMicSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.getElementById('addMicName')?.focus({ preventScroll: true });
  });

  addMicBackToList.addEventListener('click', () => {
    resetAddMicForm();
    addMicSuccessCard.classList.add('hidden');
    addMicFormWrap.hidden = false;
    setActiveNav('openmicmap');
    showOpenMicMapView();
    renderOpenMicMapView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  addMicForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (addMicSubmissionInFlight) return;
    addMicAttemptedSubmit = true;
    syncAddMicConditionalFields();

    const firstInvalidGroup = validateAddMicGroups();
    const firstInvalidField = addMicForm.checkValidity()
      ? null
      : addMicForm.querySelector('input:invalid, select:invalid, textarea:invalid');
    if (firstInvalidGroup || firstInvalidField) {
      // Surface whichever problem comes first on the page.
      const groupComesFirst = firstInvalidGroup && (
        !firstInvalidField
        || Boolean(firstInvalidGroup.compareDocumentPosition(firstInvalidField) & Node.DOCUMENT_POSITION_FOLLOWING)
      );
      if (groupComesFirst) {
        firstInvalidGroup.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstInvalidGroup.querySelector('input')?.focus({ preventScroll: true });
      } else {
        addMicForm.reportValidity();
      }
      showAddMicMessage('Please fill in the highlighted fields.', true);
      return;
    }

    const submitterName = addMicFormValue('submitterName');
    const submitterEmail = addMicFormValue('submitterEmail').toLowerCase();
    const { record, meta } = buildAddMicRecord();

    // Honeypot: bots fill the hidden "company" field. Pretend it worked.
    if (addMicFormValue('company')) {
      showAddMicSuccess(submitterName, record.name, false);
      return;
    }

    if (!supabaseClient) {
      showAddMicMessage('Submissions are temporarily unavailable. Please try again in a few minutes.', true);
      return;
    }

    hideAddMicMessage();
    setAddMicSubmitting(true, 'Submitting…');

    let flyerUrl = null;
    let flyerNote = '';
    if (addMicFlyerFile) {
      setAddMicSubmitting(true, 'Uploading flyer…');
      try {
        flyerUrl = await uploadAddMicFlyer(addMicFlyerFile, record.id);
      } catch (err) {
        console.error('Unable to upload flyer:', err);
        flyerNote = `Flyer upload failed (${addMicFlyerFile.name}): ${err?.message || err}`;
      }
      setAddMicSubmitting(true, 'Submitting…');
    }

    const notes = addMicFormValue('notes');
    const submission = {
      submitter_name: submitterName,
      submitter_email: submitterEmail,
      submitter_instagram: addMicFormValue('submitterInstagram') || null,
      submitter_role: addMicFormValue('submitterRole') || null,
      submitter_notes: [notes, flyerNote].filter(Boolean).join('\n\n') || null,
      mic_name: record.name,
      venue: record.venue || null,
      location: record.location,
      days: meta.days,
      recurrence_text: record.recurrenceText || null,
      signup_time: meta.signupTime || null,
      start_time: meta.startTime || null,
      end_time: meta.endTime || null,
      signup_type: meta.signupType,
      web_signup: record.webSignup || null,
      open_mic_type: record.openMicType || null,
      age_requirement: record.ageRequirement || null,
      price: record.priceForTime || null,
      host: record.host || null,
      flyer_url: flyerUrl,
      record,
      page_url: window.location.href
    };

    // The edge function saves the row with the service role and emails the
    // admin, so the browser never writes to the table directly.
    let result;
    try {
      result = await supabaseClient.functions.invoke('submit-open-mic', { body: submission });
    } catch (err) {
      // invoke normally reports failures in `error`, but a dropped
      // connection can reject instead. Never leave the button spinning.
      console.error('Unable to reach the open mic submission function:', err);
      showAddMicMessage('Could not submit your mic. Check your connection and try again.', true);
      setAddMicSubmitting(false);
      return;
    }

    const { data, error } = result || {};

    if (error || !data?.ok) {
      console.error('Unable to save open mic submission:', error || data);
      showAddMicMessage(`Could not submit your mic: ${await describeAddMicError(error, data)}`, true);
      setAddMicSubmitting(false);
      return;
    }

    setAddMicSubmitting(false);
    showAddMicSuccess(submitterName, record.name, Boolean(addMicFlyerFile) && !flyerUrl);
  });

  syncAddMicConditionalFields();
  scheduleAddMicPreview();
}

// --- Report a change (the "report" view) ---
// Same submission shape as the Add Your Mic form: the edge function owns the
// write, so the browser only invokes it and shows the returned error.
const REPORT_OTHER_MIC = '__other__';

const reportFormWrap = document.getElementById('reportFormWrap');
const reportChangeForm = document.getElementById('reportChangeForm');
const reportMicSelect = document.getElementById('reportMicSelect');
const reportMicNameWrap = document.getElementById('reportMicNameWrap');
const reportMicName = document.getElementById('reportMicName');
const reportChangeType = document.getElementById('reportChangeType');
const reportDateWrap = document.getElementById('reportDateWrap');
const reportShowDate = document.getElementById('reportShowDate');
const reportComment = document.getElementById('reportComment');
const reportEmail = document.getElementById('reportEmail');
const reportSubmitButton = document.getElementById('reportSubmitButton');
const reportFormMessage = document.getElementById('reportFormMessage');
const reportSuccessCard = document.getElementById('reportSuccessCard');
const reportSuccessTitle = document.getElementById('reportSuccessTitle');
const reportAnotherButton = document.getElementById('reportAnotherButton');

let reportSubmissionInFlight = false;
let reportMicOptionsLoaded = false;
let reportMicOptionsPromise = null;
let reportPresetMicId = null;
let reportPresetMicName = '';

function reportFormValue(name) {
  const field = reportChangeForm.elements[name];
  if (!field || field instanceof RadioNodeList) return '';
  return String(field.value ?? '').trim();
}

function showReportMessage(message, isError = false) {
  reportFormMessage.textContent = message;
  reportFormMessage.className = `text-center text-sm font-semibold ${isError ? 'text-red-400' : 'text-[#00C805]'}`;
  reportFormMessage.classList.remove('hidden');
}

function hideReportMessage() {
  reportFormMessage.textContent = '';
  reportFormMessage.classList.add('hidden');
}

function setReportSubmitting(isSubmitting, label = 'Send report') {
  reportSubmissionInFlight = isSubmitting;
  reportSubmitButton.disabled = isSubmitting;
  reportSubmitButton.textContent = label;
}

function syncReportConditionalFields() {
  const isOther = reportMicSelect.value === REPORT_OTHER_MIC;
  reportMicNameWrap.hidden = !isOther;
  if (!isOther) reportMicName.value = '';

  const isNotThisDate = reportChangeType.value === 'not_this_date';
  reportDateWrap.hidden = !isNotThisDate;
  reportShowDate.required = isNotThisDate;
  if (!isNotThisDate) reportShowDate.value = '';
}

// Applies a mic chosen on a card once the <select> has its real options.
function applyPendingReportSelection() {
  if (reportPresetMicId === null) return;
  const requestedId = reportPresetMicId;
  const requestedName = reportPresetMicName;
  reportPresetMicId = null;
  reportPresetMicName = '';

  const match = [...reportMicSelect.options].find((option) => option.value === requestedId);
  if (requestedId && match) {
    reportMicSelect.value = requestedId;
    reportMicName.value = '';
  } else {
    reportMicSelect.value = REPORT_OTHER_MIC;
    reportMicName.value = requestedName;
  }
  syncReportConditionalFields();
}

async function loadReportMicOptions() {
  if (reportMicOptionsLoaded) {
    applyPendingReportSelection();
    return;
  }

  if (!reportMicOptionsPromise) {
    reportMicOptionsPromise = loadOpenMicData()
      .then((mics) => {
        const options = document.createDocumentFragment();
        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = 'Choose an open mic…';
        options.append(placeholder);

        [...mics]
          .filter((mic) => mic.id && mic.name)
          .sort((a, b) => a.name.localeCompare(b.name))
          .forEach((mic) => {
            const option = document.createElement('option');
            option.value = mic.id;
            option.textContent = mic.name;
            options.append(option);
          });

        const other = document.createElement('option');
        other.value = REPORT_OTHER_MIC;
        other.textContent = 'Other / not listed';
        options.append(other);

        reportMicSelect.replaceChildren(options);
        reportMicOptionsLoaded = true;
      })
      .catch((err) => {
        reportMicOptionsPromise = null;
        console.error('Unable to load open mic choices for the report form:', err);
        showReportMessage('Could not load the open mic list. You can still choose “Other / not listed”.', true);
      });
  }

  await reportMicOptionsPromise;
  applyPendingReportSelection();
}

function resetReportForm() {
  reportChangeForm.reset();
  reportPresetMicId = null;
  reportPresetMicName = '';
  reportSubmissionInFlight = false;
  setReportSubmitting(false);
  hideReportMessage();
  reportFormWrap.hidden = false;
  reportSuccessCard.classList.add('hidden');
  syncReportConditionalFields();
}

function showReportSuccess() {
  reportFormWrap.hidden = true;
  reportSuccessCard.classList.remove('hidden');
  reportSuccessCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  reportSuccessTitle.focus({ preventScroll: true });
}

function openReportForMic(mic, dateValue) {
  resetReportForm();
  reportPresetMicId = String(mic?.id || '').trim();
  reportPresetMicName = String(mic?.name || '').trim();
  // A card is tied to the day the reader is looking at, so default the report
  // to "not happening on this date". They can change it.
  reportChangeType.value = 'not_this_date';
  reportShowDate.value = String(dateValue || '').trim() || formatSeattleIsoDate(new Date());
  syncReportConditionalFields();
  setActiveNav('report');
  showReportView();
  reportSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

reportChangeForm.addEventListener('input', hideReportMessage);
reportMicSelect.addEventListener('change', () => {
  hideReportMessage();
  syncReportConditionalFields();
});
reportChangeType.addEventListener('change', () => {
  hideReportMessage();
  syncReportConditionalFields();
});
reportAnotherButton.addEventListener('click', () => {
  resetReportForm();
  reportSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  reportMicSelect.focus({ preventScroll: true });
});

reportChangeForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (reportSubmissionInFlight) return;
  syncReportConditionalFields();

  const isOther = reportMicSelect.value === REPORT_OTHER_MIC;
  const selectedMicName = reportMicSelect.value
    ? reportMicSelect.selectedOptions[0]?.textContent || ''
    : '';
  const result = buildChangeReportPayload({
    micId: isOther ? '' : reportMicSelect.value,
    micName: isOther ? reportMicName.value : selectedMicName,
    changeType: reportChangeType.value,
    showDate: reportDateWrap.hidden ? '' : reportShowDate.value,
    comment: reportComment.value,
    email: reportEmail.value,
    pageUrl: window.location.href
  });

  if (!result.ok) {
    showReportMessage(result.error, true);
    return;
  }

  // Honeypot: bots fill the hidden "company" field. Pretend it worked.
  if (reportFormValue('company')) {
    showReportSuccess();
    return;
  }

  if (!supabaseClient) {
    showReportMessage('Reports are temporarily unavailable. Please try again in a few minutes.', true);
    return;
  }

  hideReportMessage();
  setReportSubmitting(true, 'Sending…');

  let response;
  try {
    response = await supabaseClient.functions.invoke('report-open-mic-change', { body: result.payload });
  } catch (err) {
    // invoke normally reports failures in `error`, but a dropped connection
    // can reject instead. Never leave the button spinning.
    console.error('Unable to reach the change report function:', err);
    showReportMessage('Could not send your report. Check your connection and try again.', true);
    setReportSubmitting(false);
    return;
  }

  const { data, error } = response || {};
  if (error || !data?.ok) {
    console.error('Unable to send the change report:', error || data);
    showReportMessage(`Could not send your report: ${await describeAddMicError(error, data)}`, true);
    setReportSubmitting(false);
    return;
  }

  setReportSubmitting(false);
  showReportSuccess();
});

syncReportConditionalFields();

// --- Admin review panel (internally: the "admin" view) ---
// Approving a submission copies its record into public.published_open_mics via
// approve_open_mic_submission(); loadOpenMicData() merges that table on top of
// data/open-mics.json, so the mic is live in seconds with no redeploy. Every
// write goes through an admin-gated security-definer RPC — the browser holds no
// write grants on either table.
const ADMIN_STATUS_LABELS = {
  new: 'New',
  added: 'Published',
  rejected: 'Rejected',
  duplicate: 'Duplicate'
};
const ADMIN_CHANGE_REPORT_STATUS_LABELS = {
  new: 'New',
  accepted: 'Accepted',
  dismissed: 'Dismissed'
};
// The same sanity box scripts/geocode-open-mics.mjs uses.
const ADMIN_WASHINGTON_BOUNDS = {
  minLatitude: 45.4,
  maxLatitude: 49.1,
  minLongitude: -124.9,
  maxLongitude: -116.8
};
const ADMIN_CENSUS_ENDPOINT = 'https://geocoding.geo.census.gov/geocoder/locations/onelineaddress';
const ADMIN_NOMINATIM_ENDPOINT = 'https://nominatim.openstreetmap.org/search';
const ADMIN_NOMINATIM_DELAY_MS = 1100;

const adminSignInCard = document.getElementById('adminSignInCard');
const adminSignInForm = document.getElementById('adminSignInForm');
const adminEmailInput = document.getElementById('adminEmail');
const adminSignInButton = document.getElementById('adminSignInButton');
const adminSignInMessage = document.getElementById('adminSignInMessage');
const adminNavButton = document.getElementById('adminNavButton');

// The tab is always in the DOM (still clickable) but styled like a dead,
// greyed-out item for everyone except a confirmed admin.
function setAdminNavGhost(ghost) {
  adminNavButton.classList.toggle('nav-button--ghost', ghost);
  if (ghost) adminNavButton.setAttribute('tabindex', '-1');
  else adminNavButton.removeAttribute('tabindex');
}
const adminPanel = document.getElementById('adminPanel');
const adminStatusFilter = document.getElementById('adminStatusFilter');
const adminRefreshButton = document.getElementById('adminRefreshButton');
const adminSignOutButton = document.getElementById('adminSignOutButton');
const adminWhoami = document.getElementById('adminWhoami');
const adminQueue = document.getElementById('adminQueue');
const adminQueueStatus = document.getElementById('adminQueueStatus');
const adminReportsQueue = document.getElementById('adminReportsQueue');
const adminReportsStatus = document.getElementById('adminReportsStatus');
const adminReportsCount = document.getElementById('adminReportsCount');


const ADMIN_PRIMARY_BUTTON =
  'rounded-lg bg-[#00C805] px-4 py-2 text-sm font-bold text-black transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60';
const ADMIN_SECONDARY_BUTTON =
  'rounded-lg border border-zinc-700 px-3 py-2 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-60';

let adminIsAuthorized = false;
// Edits made in the queue, keyed by submission id, so a half-finished record
// survives a re-render of the list.
const adminEditedRecords = new Map();
// Ids already committed to data/open-mics.json. A published row sharing one is
// shadowed by the file (see mergeOpenMicRecords), so the panel flags it.
let adminFileIds = new Set();

function adminEl(tag, className, textContent) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (textContent !== undefined) node.textContent = textContent;
  return node;
}

function showAdminSignInMessage(message, isError = false) {
  adminSignInMessage.textContent = message;
  adminSignInMessage.className = `mt-3 text-sm ${isError ? 'text-red-400' : 'text-emerald-400'}`;
}

function isUsableOpenMicCoordinate(latitude, longitude) {
  return Number.isFinite(latitude)
    && Number.isFinite(longitude)
    && latitude >= ADMIN_WASHINGTON_BOUNDS.minLatitude
    && latitude <= ADMIN_WASHINGTON_BOUNDS.maxLatitude
    && longitude >= ADMIN_WASHINGTON_BOUNDS.minLongitude
    && longitude <= ADMIN_WASHINGTON_BOUNDS.maxLongitude;
}

// Ported from scripts/geocode-open-mics.mjs so the panel and the offline
// geocoder try the same address variants for a stubborn address.
function buildOpenMicGeocodeQueries(location) {
  const value = String(location || '').trim();
  const parts = value.split(',').map((part) => part.trim()).filter(Boolean);
  const firstAddressPart = parts.findIndex((part) => /\d/.test(part));
  const addressOnly = firstAddressPart > 0 ? parts.slice(firstAddressPart).join(', ') : '';
  const withoutUnit = value
    .replace(/\s+(?:#\s*\w+|suite\s*#?\w+|ste\s*\w+|units?\s+[a-z](?:-[a-z])?|annex building)(?=,|$)/i, '')
    .trim();
  const withoutConflictingDirectional = withoutUnit
    .replace(/\b(NE|NW|SE|SW)\s+(?:NE|NW|SE|SW)(?=,)/i, '$1');
  const withoutUnitParts = withoutUnit.split(',').map((part) => part.trim()).filter(Boolean);
  const firstCleanAddressPart = withoutUnitParts.findIndex((part) => /\d/.test(part));
  const cleanAddressOnly = firstCleanAddressPart > 0
    ? withoutUnitParts.slice(firstCleanAddressPart).join(', ')
    : '';
  return [...new Set([
    value,
    addressOnly,
    withoutUnit,
    cleanAddressOnly,
    withoutConflictingDirectional
  ].filter(Boolean))];
}

async function geocodeWithCensus(query) {
  if (!/\d/.test(query)) return null;
  const url = new URL(ADMIN_CENSUS_ENDPOINT);
  url.searchParams.set('address', query);
  url.searchParams.set('benchmark', 'Public_AR_Current');
  url.searchParams.set('format', 'json');

  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`Census Geocoder returned HTTP ${response.status}`);
  const payload = await response.json();
  const match = payload?.result?.addressMatches?.[0];
  const latitude = Number(match?.coordinates?.y);
  const longitude = Number(match?.coordinates?.x);
  return isUsableOpenMicCoordinate(latitude, longitude) ? { latitude, longitude } : null;
}

async function geocodeWithNominatim(query) {
  const url = new URL(ADMIN_NOMINATIM_ENDPOINT);
  url.searchParams.set('q', query);
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('limit', '1');
  url.searchParams.set('countrycodes', 'us');
  url.searchParams.set('viewbox', '-124.9,49.1,-116.8,45.4');
  url.searchParams.set('bounded', '1');

  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`Nominatim returned HTTP ${response.status}`);
  const results = await response.json();
  const latitude = Number(results?.[0]?.lat);
  const longitude = Number(results?.[0]?.lon);
  return isUsableOpenMicCoordinate(latitude, longitude) ? { latitude, longitude } : null;
}

// Census first: no API key, CORS headers, and no User-Agent requirement — which
// a browser can't satisfy anyway, and Nominatim's usage policy asks for one. So
// Nominatim is only the fallback, throttled to its one-request-per-second rule.
async function geocodeOpenMicAddress(location) {
  const queries = buildOpenMicGeocodeQueries(location);
  if (!queries.length) return null;

  for (const query of queries) {
    try {
      const coordinates = await geocodeWithCensus(query);
      if (coordinates) return coordinates;
    } catch (err) {
      console.error(`Census lookup failed for "${query}":`, err);
    }
  }

  for (const [index, query] of queries.entries()) {
    if (index > 0) await new Promise((resolve) => window.setTimeout(resolve, ADMIN_NOMINATIM_DELAY_MS));
    try {
      const coordinates = await geocodeWithNominatim(query);
      if (coordinates) return coordinates;
    } catch (err) {
      console.error(`Nominatim lookup failed for "${query}":`, err);
    }
  }

  return null;
}

// "19:30" -> "7:30 PM", matching the edge function's formatClock.
function formatAdminClock(value) {
  const match = /^(\d{1,2}):(\d{2})/.exec(String(value || ''));
  if (!match) return String(value || '').trim() || '—';
  const hour24 = Number(match[1]) % 24;
  return `${hour24 % 12 || 12}:${match[2]} ${hour24 >= 12 ? 'PM' : 'AM'}`;
}

function formatAdminTimestamp(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? String(value || '')
    : date.toLocaleString('en-US', {
      timeZone: 'America/Los_Angeles',
      dateStyle: 'medium',
      timeStyle: 'short'
    });
}

function normalizeAdminId(value) {
  return String(value || '').trim().toLowerCase();
}

async function sendAdminMagicLink(email) {
  const redirectUrl = new URL(window.location.origin + window.location.pathname);
  if (!IS_LOCAL_DEV) redirectUrl.protocol = 'https:';
  redirectUrl.searchParams.set('admin', '1');
  // shouldCreateUser:false — a typo'd address must never mint a new auth user.
  return supabaseClient.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: redirectUrl.toString(), shouldCreateUser: false }
  });
}

adminSignInForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = adminEmailInput.value.trim().toLowerCase();
  if (!email) {
    showAdminSignInMessage('Enter your admin email address.', true);
    return;
  }

  adminSignInButton.disabled = true;
  adminSignInButton.textContent = 'Sending…';
  const { error } = await sendAdminMagicLink(email);
  adminSignInButton.disabled = false;
  adminSignInButton.textContent = 'Email me a link';

  // Deliberately the same answer either way: with shouldCreateUser off, a
  // specific error would tell a stranger which addresses are admins.
  if (error) console.error('Unable to send the admin magic link:', error);
  showAdminSignInMessage('If that address is an admin, the sign-in link is on its way.');
});

adminSignOutButton.addEventListener('click', async () => {
  await supabaseClient.auth.signOut();
  adminEditedRecords.clear();
  showAdminSignInMessage('Signed out.');
});

adminStatusFilter.addEventListener('change', () => loadAdminSubmissions());
adminRefreshButton.addEventListener('click', () => loadAdminData());

// Reveals the panel only when the RPC agrees the signed-in email is an admin.
// The RPC is also what every write re-checks, so this is UI, not the gate.
async function refreshAdminAuthorization(session) {
  if (!session?.user?.email) {
    adminIsAuthorized = false;
    setAdminNavGhost(true);
    adminPanel.hidden = true;
    adminSignInCard.hidden = false;
    return false;
  }

  const email = session.user.email;
  let authorized = false;
  let checkFailed = false;
  try {
    const { data, error } = await supabaseClient.rpc('is_app_admin');
    if (error) throw error;
    authorized = data === true;
  } catch (err) {
    checkFailed = true;
    console.error('Unable to check admin access:', err);
  }

  // A transient failure (network blip, slow response) is not a "not an admin"
  // answer — keep the session alive instead of forcing a fresh sign-in.
  if (checkFailed) {
    if (adminIsAuthorized) return true;
    showAdminSignInMessage(
      'Could not verify admin access just now — you are still signed in. Try refreshing.',
      true
    );
    return false;
  }

  adminIsAuthorized = authorized;
  setAdminNavGhost(!authorized);
  adminPanel.hidden = !authorized;
  adminSignInCard.hidden = authorized;

  if (!authorized) {
    showAdminSignInMessage(`${email} is not an admin account.`, true);
    await supabaseClient.auth.signOut();
    return false;
  }

  adminWhoami.textContent = `Signed in as ${email}`;
  return true;
}

async function loadAdminFileIds() {
  try {
    const response = await fetch(OPEN_MIC_JSON_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const records = await response.json();
    adminFileIds = new Set(
      (Array.isArray(records) ? records : [])
        .map((record) => normalizeAdminId(record?.id))
        .filter(Boolean)
    );
  } catch (err) {
    console.error('Unable to read data/open-mics.json for the admin panel:', err);
  }
}

async function loadAdminData() {
  if (!adminIsAuthorized) return;
  await loadAdminFileIds();
  await loadAdminSubmissions();
}


// Acting on a card removes it from the queue, so the outcome has to be
// reported outside the card that is about to be re-rendered away.
function setAdminQueueNotice(text, tone = 'text-zinc-400') {
  adminQueueStatus.hidden = false;
  adminQueueStatus.className = `text-sm ${tone}`;
  adminQueueStatus.textContent = text;
}

async function loadAdminSubmissions() {
  if (!adminIsAuthorized) return;
  await Promise.all([loadAdminSubmissionList(), loadAdminChangeReports()]);
}

async function loadAdminSubmissionList() {
  setAdminQueueNotice('Loading submissions…');
  adminQueue.replaceChildren();

  const status = adminStatusFilter.value;
  let request = supabaseClient
    .from('open_mic_submissions')
    .select('*')
    .order('created_at', { ascending: true });
  if (status !== 'all') request = request.eq('status', status);

  const { data, error } = await request;
  if (error) {
    console.error('Unable to load submissions:', error);
    setAdminQueueNotice(`Could not load submissions: ${error.message}`, 'text-red-400');
    return;
  }
  if (!data?.length) {
    setAdminQueueNotice(status === 'all' ? 'No submissions yet.' : `No ${status} submissions.`);
    return;
  }

  adminQueueStatus.hidden = true;
  data.forEach((row) => adminQueue.append(renderAdminSubmissionCard(row)));
}

async function loadAdminChangeReports() {
  if (!adminIsAuthorized) return false;
  adminReportsStatus.hidden = false;
  adminReportsStatus.className = 'text-sm text-zinc-400';
  adminReportsStatus.textContent = 'Loading change reports…';
  adminReportsQueue.replaceChildren();
  adminReportsCount.hidden = true;

  const { data, error } = await supabaseClient
    .from('open_mic_change_reports')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    console.error('Unable to load change reports:', error);
    adminReportsStatus.className = 'text-sm text-red-400';
    adminReportsStatus.textContent = `Could not load change reports: ${error.message}`;
    return false;
  }

  const rows = Array.isArray(data) ? data : [];
  const newCount = rows.filter((row) => row.status === 'new').length;
  adminReportsCount.hidden = false;
  adminReportsCount.textContent = `${newCount} new`;

  if (!rows.length) {
    adminReportsStatus.textContent = 'No change reports yet.';
    return true;
  }

  adminReportsStatus.hidden = true;
  rows.forEach((row) => adminReportsQueue.append(renderAdminChangeReportCard(row)));
  return true;
}

async function reviewAdminChangeReport(row, status, label, button) {
  button.disabled = true;
  const { error } = await supabaseClient.rpc('review_open_mic_change_report', {
    p_report_id: row.id,
    p_status: status,
    p_notes: null
  });

  if (error) {
    console.error(`Unable to mark change report #${row.id} ${status}:`, error);
    adminReportsStatus.hidden = false;
    adminReportsStatus.className = 'text-sm text-red-400';
    adminReportsStatus.textContent = `Could not update the report: ${error.message}`;
    button.disabled = false;
    return;
  }

  if (!await loadAdminChangeReports()) return;
  adminReportsStatus.hidden = false;
  adminReportsStatus.className = 'text-sm text-emerald-400';
  adminReportsStatus.textContent = `Report #${row.id} is now ${label}.`;
}

function renderAdminChangeReportCard(row) {
  const card = adminEl('article', 'addmic-card');

  const header = adminEl('div', 'mb-3 flex flex-wrap items-start justify-between gap-3');
  const heading = adminEl('div', 'min-w-0');
  heading.append(adminEl('h3', 'text-lg font-black text-zinc-50', String(row.mic_name || 'Open mic report')));
  heading.append(adminEl('p', 'text-sm text-zinc-400', getChangeReportTypeLabel(row.change_type)));
  header.append(heading);

  const status = String(row.status || '').trim();
  const badgeClass = `admin-badge${status === 'new' ? ' admin-badge--new' : status === 'dismissed' ? ' admin-badge--warn' : ''}`;
  header.append(adminEl('span', badgeClass, ADMIN_CHANGE_REPORT_STATUS_LABELS[status] || status || 'Unknown'));
  card.append(header);

  const facts = adminEl('dl', 'grid gap-x-6 gap-y-1 text-sm text-zinc-300 sm:grid-cols-2');
  const fact = (label, value) => {
    if (!value) return;
    const wrap = adminEl('div', 'flex min-w-0 gap-2');
    wrap.append(adminEl('dt', 'shrink-0 font-semibold text-zinc-500', `${label}:`));
    wrap.append(adminEl('dd', 'min-w-0 break-words', value));
    facts.append(wrap);
  };
  fact('Date', formatChangeReportDate(row.show_date));
  fact('Received', formatAdminTimestamp(row.created_at));
  if (facts.childElementCount) card.append(facts);

  if (row.comment) {
    card.append(adminEl('p', 'mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-zinc-200', String(row.comment)));
  }

  const reporterEmail = String(row.reporter_email || '').trim();
  if (reporterEmail) {
    const line = adminEl('p', 'mt-2 text-sm text-zinc-400');
    line.append('Reporter: ');
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reporterEmail)) {
      const link = adminEl('a', 'font-semibold text-[#00C805] underline', reporterEmail);
      link.setAttribute('href', `mailto:${reporterEmail}`);
      line.append(link);
    } else {
      line.append(adminEl('span', 'break-words', reporterEmail));
    }
    card.append(line);
  }

  const buttons = adminEl('div', 'mt-4 flex flex-wrap gap-2');
  if (status === 'new') {
    const acceptButton = adminEl('button', ADMIN_PRIMARY_BUTTON, 'Accept');
    acceptButton.type = 'button';
    acceptButton.addEventListener('click', () => reviewAdminChangeReport(row, 'accepted', 'accepted', acceptButton));

    const dismissButton = adminEl('button', ADMIN_SECONDARY_BUTTON, 'Dismiss');
    dismissButton.type = 'button';
    dismissButton.addEventListener('click', () => reviewAdminChangeReport(row, 'dismissed', 'dismissed', dismissButton));

    buttons.append(acceptButton, dismissButton);
  } else {
    const reopenButton = adminEl('button', ADMIN_SECONDARY_BUTTON, 'Reopen');
    reopenButton.type = 'button';
    reopenButton.addEventListener('click', () => reviewAdminChangeReport(row, 'new', 'new', reopenButton));
    buttons.append(reopenButton);
  }
  card.append(buttons);

  return card;
}

function renderAdminSubmissionCard(row) {
  const card = adminEl('article', 'addmic-card');
  const startingRecord = adminEditedRecords.get(row.id)
    || (row.record && typeof row.record === 'object' && !Array.isArray(row.record) ? row.record : {});

  const header = adminEl('div', 'mb-4 flex flex-wrap items-start justify-between gap-3');
  const heading = adminEl('div', 'min-w-0');
  heading.append(adminEl('h3', 'text-lg font-black text-zinc-50', `#${row.id} · ${row.mic_name}`));
  heading.append(adminEl('p', 'text-sm text-zinc-400', row.location));
  header.append(heading);

  const badges = adminEl('div', 'flex flex-wrap items-center gap-2');
  badges.append(adminEl(
    'span',
    `admin-badge${row.status === 'new' ? ' admin-badge--new' : ''}`,
    ADMIN_STATUS_LABELS[row.status] || row.status
  ));
  if (adminFileIds.has(normalizeAdminId(startingRecord.id))) {
    badges.append(adminEl('span', 'admin-badge admin-badge--warn', 'Already in JSON'));
  }
  header.append(badges);
  card.append(header);

  const facts = adminEl('dl', 'grid gap-x-6 gap-y-1 text-sm text-zinc-300 sm:grid-cols-2');
  const fact = (label, value) => {
    if (!value) return;
    const wrap = adminEl('div', 'flex min-w-0 gap-2');
    wrap.append(adminEl('dt', 'shrink-0 font-semibold text-zinc-500', `${label}:`));
    wrap.append(adminEl('dd', 'min-w-0 break-words', value));
    facts.append(wrap);
  };
  fact('Venue', row.venue);
  fact('Schedule', row.recurrence_text || (row.days || []).join(', '));
  fact(
    'Sign-up',
    `${formatAdminClock(row.signup_time)} · show ${formatAdminClock(row.start_time)}`
    + `${row.end_time ? ` – ${formatAdminClock(row.end_time)}` : ''}`
  );
  fact('Method', [row.signup_type, row.web_signup].filter(Boolean).join(' · '));
  fact('Details', [row.open_mic_type, row.age_requirement, row.price].filter(Boolean).join(' · '));
  fact('Host', row.host);
  fact(
    'From',
    `${row.submitter_name} <${row.submitter_email}>${row.submitter_role ? ` (${row.submitter_role})` : ''}`
  );
  fact('Instagram', row.submitter_instagram);
  fact('Received', formatAdminTimestamp(row.created_at));
  fact('Their notes', row.submitter_notes);
  fact('Review notes', row.review_notes);
  card.append(facts);

  if (row.flyer_url) {
    const flyer = adminEl('a', 'mt-3 inline-block text-sm font-semibold text-[#00C805] underline', 'Open the flyer');
    flyer.href = row.flyer_url;
    flyer.target = '_blank';
    flyer.rel = 'noopener noreferrer';
    card.append(flyer);
  }

  // Editable record beside a live listing preview, using the same
  // normalize/render pair the Submit Your Open Mic preview uses.
  const grid = adminEl(
    'div',
    'mt-5 grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(280px,340px)] xl:items-start'
  );
  const editorWrap = adminEl('div', 'min-w-0');
  editorWrap.append(adminEl(
    'label',
    'mb-1 block text-xs font-bold uppercase tracking-wider text-zinc-500',
    'open-mics.json record'
  ));
  const editor = adminEl('textarea', 'field');
  editor.value = JSON.stringify(startingRecord, null, 2);
  editor.spellcheck = false;
  editorWrap.append(editor);
  const editorError = adminEl('p', 'mt-1 text-sm text-red-400');
  editorError.hidden = true;
  editorWrap.append(editorError);
  grid.append(editorWrap);

  const previewWrap = adminEl('div', 'addmic-preview min-w-0');
  grid.append(previewWrap);
  card.append(grid);

  function readEditor() {
    try {
      const parsed = JSON.parse(editor.value);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('the record must be a JSON object');
      }
      editorError.hidden = true;
      return parsed;
    } catch (err) {
      editorError.textContent = `Invalid JSON: ${err.message}`;
      editorError.hidden = false;
      return null;
    }
  }

  function renderPreview() {
    const parsed = readEditor();
    const mic = parsed ? normalizeOpenMicRecord(parsed) : null;
    if (!mic) {
      previewWrap.replaceChildren(
        adminEl('p', 'addmic-preview-empty', 'The record needs a name before it can preview.')
      );
      return;
    }
    const previewCard = renderOpenMicCard(mic, false, false, null, null, null);
    previewCard.removeAttribute('id');
    previewCard.classList.remove('cursor-pointer');
    previewWrap.replaceChildren(previewCard);
  }

  editor.addEventListener('input', () => {
    const parsed = readEditor();
    if (parsed) adminEditedRecords.set(row.id, parsed);
    renderPreview();
  });
  renderPreview();

  // Coordinates. Submitted records never carry them, so approving geocodes the
  // address first — otherwise the mic would list without a map pin.
  const coordsRow = adminEl('div', 'mt-4 flex flex-wrap items-end gap-2');
  const makeCoordInput = (label, value) => {
    const wrap = adminEl('div');
    wrap.append(adminEl('label', 'mb-1 block text-xs font-bold uppercase tracking-wider text-zinc-500', label));
    const input = adminEl('input', 'field w-36 py-2 text-sm');
    input.type = 'text';
    input.inputMode = 'decimal';
    input.value = Number.isFinite(Number(value)) && value !== undefined && value !== null && value !== ''
      ? String(value)
      : '';
    wrap.append(input);
    coordsRow.append(wrap);
    return input;
  };
  const latitudeInput = makeCoordInput('Latitude', startingRecord.latitude);
  const longitudeInput = makeCoordInput('Longitude', startingRecord.longitude);
  const lookupButton = adminEl('button', ADMIN_SECONDARY_BUTTON, 'Look up address');
  lookupButton.type = 'button';
  coordsRow.append(lookupButton);
  card.append(coordsRow);

  const notesInput = adminEl('input', 'field mt-4 py-2 text-sm');
  notesInput.type = 'text';
  notesInput.placeholder = 'Review notes (saved with Reject or Duplicate)';
  notesInput.value = row.review_notes || '';
  card.append(notesInput);

  const actions = adminEl('div', 'mt-4 flex flex-wrap items-center gap-2');
  const approveButton = adminEl('button', ADMIN_PRIMARY_BUTTON, 'Approve & publish');
  approveButton.type = 'button';
  const rejectButton = adminEl('button', ADMIN_SECONDARY_BUTTON, 'Reject');
  rejectButton.type = 'button';
  const duplicateButton = adminEl('button', ADMIN_SECONDARY_BUTTON, 'Mark duplicate');
  duplicateButton.type = 'button';
  const reopenButton = adminEl('button', ADMIN_SECONDARY_BUTTON, 'Back to new');
  reopenButton.type = 'button';
  actions.append(approveButton, rejectButton, duplicateButton, reopenButton);
  card.append(actions);

  const message = adminEl('p', 'mt-3 text-sm text-zinc-400');
  message.hidden = true;
  card.append(message);

  const buttons = [approveButton, rejectButton, duplicateButton, reopenButton, lookupButton];
  function setBusy(busy) {
    buttons.forEach((button) => { button.disabled = busy; });
  }
  function say(text, tone = 'text-zinc-400') {
    message.hidden = false;
    message.className = `mt-3 text-sm ${tone}`;
    message.textContent = text;
  }

  function readCoordinates() {
    const latitude = Number(latitudeInput.value.trim());
    const longitude = Number(longitudeInput.value.trim());
    const provided = latitudeInput.value.trim() !== '' || longitudeInput.value.trim() !== '';
    return { latitude, longitude, provided, usable: isUsableOpenMicCoordinate(latitude, longitude) };
  }

  async function lookupCoordinates(address) {
    say('Looking up the address…');
    const coordinates = await geocodeOpenMicAddress(address);
    if (!coordinates) return null;
    latitudeInput.value = String(coordinates.latitude);
    longitudeInput.value = String(coordinates.longitude);
    return coordinates;
  }

  lookupButton.addEventListener('click', async () => {
    setBusy(true);
    const parsed = readEditor();
    const coordinates = await lookupCoordinates(parsed?.location || row.location);
    setBusy(false);
    say(
      coordinates
        ? `Found ${coordinates.latitude}, ${coordinates.longitude}.`
        : 'No match. Enter the coordinates by hand, or publish without a map pin.',
      coordinates ? 'text-emerald-400' : 'text-yellow-400'
    );
  });

  // Set once the admin has been warned that a mic would publish with no pin;
  // pressing Approve again goes ahead anyway.
  let approveWithoutCoordinatesConfirmed = false;

  approveButton.addEventListener('click', async () => {
    const parsed = readEditor();
    if (!parsed) {
      say('Fix the JSON above before publishing.', 'text-red-400');
      return;
    }

    setBusy(true);
    let coordinates = readCoordinates();
    if (!coordinates.usable && !coordinates.provided && !approveWithoutCoordinatesConfirmed) {
      await lookupCoordinates(parsed.location || row.location);
      coordinates = readCoordinates();
    }

    if (!coordinates.usable && !approveWithoutCoordinatesConfirmed) {
      approveWithoutCoordinatesConfirmed = true;
      setBusy(false);
      say(
        coordinates.provided
          ? 'Those coordinates are outside Washington. Fix them, or press Approve again to publish without a map pin.'
          : 'Could not geocode that address. Add coordinates, or press Approve again to publish without a map pin.',
        'text-yellow-400'
      );
      return;
    }

    const record = { ...parsed };
    if (coordinates.usable) {
      record.latitude = coordinates.latitude;
      record.longitude = coordinates.longitude;
    }

    let result;
    try {
      result = await supabaseClient.functions.invoke('approve-open-mic', {
        body: { submission_id: row.id, record }
      });
    } catch (err) {
      say('Could not confirm approval. Refresh the queue to check the listing before trying again.', 'text-red-400');
      return;
    } finally {
      setBusy(false);
    }
    const { data, error } = result || {};

    if (error || !data?.ok) {
      console.error('Unable to publish the submission:', error);
      say(`Could not publish: ${await describeAddMicError(error, data)}`, 'text-red-400');
      return;
    }

    adminEditedRecords.delete(row.id);
    invalidateOpenMicData();
    await loadAdminData();
    setAdminQueueNotice(
      `Published “${record.name || row.mic_name}”${coordinates.usable ? '' : ' without a map pin'}.`
      + ' It is live on the list now.'
      + (data.emailSent
        ? ' The confirmation email has been sent to the submitter.'
        : ' The confirmation email could not be confirmed. Open this submission under Added and approve again to retry.'),
      data.emailSent ? 'text-emerald-400' : 'text-yellow-400'
    );
  });

  async function review(status, label) {
    setBusy(true);
    const { error } = await supabaseClient.rpc('review_open_mic_submission', {
      p_submission_id: row.id,
      p_status: status,
      p_notes: notesInput.value.trim() || null
    });
    setBusy(false);

    if (error) {
      console.error(`Unable to mark the submission ${status}:`, error);
      say(`Could not mark it ${label}: ${error.message}`, 'text-red-400');
      return;
    }
    await loadAdminData();
    setAdminQueueNotice(`#${row.id} ${row.mic_name} is now marked ${label}.`, 'text-emerald-400');
  }

  rejectButton.addEventListener('click', () => review('rejected', 'rejected'));
  duplicateButton.addEventListener('click', () => review('duplicate', 'a duplicate'));
  reopenButton.addEventListener('click', () => review('new', 'new'));

  return card;
}


async function initializeApp() {
  const configured = !SUPABASE_URL.includes('YOUR_') && !SUPABASE_ANON_KEY.includes('YOUR_');
  if (!configured) {
    if (verificationTabRequested) {
      enterStandaloneVerificationMode();
      verificationLoadingCard.classList.add('hidden');
      verificationErrorCard.classList.remove('hidden');
      verificationErrorMessage.textContent = 'Supabase configuration is missing.';
    } else {
      showFormMessage('Add your Supabase URL and anon key in index.html before submitting.', true);
    }
    return;
  }

  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  supabaseClient.auth.onAuthStateChange(async (event, session) => {
    // The admin panel keeps its session; verification signs itself out again.
    // INITIAL_SESSION is initializeApp's job, so this only handles the magic
    // link landing and sign-out.
    if (adminRequested) {
      if (event === 'INITIAL_SESSION') return;
      const wasAuthorized = adminIsAuthorized;
      const authorized = await refreshAdminAuthorization(session);
      if (authorized && !wasAuthorized) await loadAdminData();
      return;
    }

    if (!verificationTabRequested) return;

    const hasVerificationSession = Boolean(session?.user?.email);
    console.log('Auth event:', event);
    console.log('Verification session available:', hasVerificationSession);

    if (event === 'SIGNED_IN' && hasVerificationSession) {
      window.setTimeout(() => verifyPendingSignup(session), 0);
    }
  });

  const { data: { session }, error: sessionError } = await supabaseClient.auth.getSession();
  const hasVerificationSession = Boolean(session?.user?.email);
  console.log('Startup verification session available:', hasVerificationSession);

  if (sessionError) {
    console.error('Unable to read the authentication session:', sessionError);
  }

  if (verificationTabRequested) {
    enterStandaloneVerificationMode();
    if (hasVerificationSession) {
      await verifyPendingSignup(session);
    } else {
      window.setTimeout(() => {
        if (!verificationHandled && !verificationInProgress) {
          verificationLoadingCard.classList.add('hidden');
          verificationErrorCard.classList.remove('hidden');
        }
      }, 5000);
    }
    return;
  }

  if (adminRequested) {
    setActiveNav('admin');
    showAdminView();
    if (await refreshAdminAuthorization(session)) await loadAdminData();
    return;
  }

  // Not on the review entry point, but an admin session may still be live from
  // an earlier visit — reveal the nav tab so the panel is one tap away.
  if (session?.user?.email) {
    supabaseClient.rpc('is_app_admin').then(({ data }) => {
      adminIsAuthorized = data === true;
      setAdminNavGhost(!adminIsAuthorized);
      adminPanel.hidden = !adminIsAuthorized;
      adminSignInCard.hidden = adminIsAuthorized;
      if (adminIsAuthorized) adminWhoami.textContent = `Signed in as ${session.user.email}`;
    }).catch((err) => console.error('Unable to check admin access:', err));
  }

  const lineupModeRequested = lineupRequested && !signupRequested && !addMicRequested;

  if (reportRequested) {
    setActiveNav('report');
    showReportView();
  } else if (addMicRequested) {
    // Shared link for hosts: stagetimepnw.com/add-mic
    setActiveNav('addmic');
    showAddMicView();
  } else if (halloweenRequested) {
    // Shared link: stagetimepnw.com/halloween
    setActiveNav('halloween');
    showHalloweenView();
    await refreshHalloweenSignupsOpen();
  } else if (lineupModeRequested) {
    // Shared link: stagetimepnw.com/?lineup=1. On Fridays the lineup is also
    // one tap away on the "Tonight's Line Up" tab, but it is never the landing view.
    setActiveNav('home');
    await loadLineup();
    startLineupRefreshTimer();
  } else if (signupRequested) {
    // Shared link stagetimepnw.com/?signup=1 is paused for maintenance: show a notice, not the form.
    setActiveNav('home');
    showHomeView();
    signupCard.classList.add('hidden');
    signupWindowStatus?.classList.add('hidden');
    document.getElementById('signupIntro')?.classList.add('hidden');
    document.getElementById('signupMaintenanceNotice')?.classList.remove('hidden');
  } else {
    // Default landing view: the PNW open mic list & map.
    setActiveNav('openmicmap');
    showOpenMicMapView();
    renderOpenMicMapView();
  }
}

initializeApp();
