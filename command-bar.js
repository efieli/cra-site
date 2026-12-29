// Cra's command bar, to try on the page: type and it finds features, sites to search and every action Cra has.
// What can be done to a web page is done to this one; the rest says that it needs Cra. The names, keys and other words
// for them are the app's own, from KeyBindings.swift and ActionAliases.swift in github.com/crabrowser/cra; the look and the
// sizes are those of CommandBarView.swift, CommandBarType.swift, CommandBarTones.swift and CommandBarShadow.swift there.
// id, name, keys, other words that find it
const ACTIONS = [
  ["newTab", "New Tab…", "⌘ T", "new tab"],
  ["newBlankWindow", "Blank Window", "⌃ ⌘ N", "blank window, this window, create window"],
  ["newIncognitoWindow", "New Incognito Window", "⇧ ⌘ N", "incognito, private, create incognito window, new private window"],
  ["newLittleWindow", "New Little Window", "⌥ ⌘ N", "little window, little arc, quick lookup, mini window, floating window"],
  ["reopenClosedTab", "Restore Last Closed Tab", "⇧ ⌘ T", "reopen, undo close, restore, reopen closed tab"],
  ["editURL", "Open Command Bar", "⌘ L", "url, address, command bar"],
  ["newFolder", "New Folder", "", "folder"],
  ["newSpace", "New Space…", "", "space, create new space"],
  ["newProfile", "New Profile", "", "profile"],
  ["newBoost", "New Boost", "", "boost, restyle, zap, create boost, boost the current page, edit boost"],
  ["newEasel", "New Easel", "⌃ ⇧ E", "easel, whiteboard, canvas, draw, mood board"],
  ["closeTab", "Close Tab", "⌘ W", "close, archive tab, exit tab, deselect"],
  ["closeGroup", "Close Group", "", "close tab group"],
  ["share", "Share…", "", "share, airdrop"],
  ["capturePage", "Capture…", "⇧ ⌘ 2", "capture, screenshot, snapshot, cut out"],
  ["ChatGPTCommandBar", "Ask ChatGPT", "⌥ ⌘ G", "chatgpt, ask chatgpt, gpt"],
  ["captureFullPage", "Capture Full Page", "", "full page, screenshot, full page capture, capture entire page, screenshot full page"],
  ["capturePortrait", "Capture in Portrait Mode", "", "portrait, mobile screenshot, screenshot in portrait mode, capture portrait, portrait mode"],
  ["savePageAs", "Save Page As", "⇧ ⌘ S", "save page, download page, save file"],
  ["installApp", "Install Page as App…", "", "install app, add to dock, web app, create shortcut"],
  ["notifyMe", "Notify Me When This Page Changes…", "", "notify, watch, monitor, alert, track page"],
  ["print", "Print", "⌘ P", "print page"],
  ["copyURL", "Copy URL", "⇧ ⌘ C", "copy link"],
  ["copyURLMarkdown", "Copy URL as Markdown", "⌥ ⇧ ⌘ C", "markdown, copy link as markdown, copy markdown"],
  ["copyURLQuote", "Copy URL as Quote", "⌃ ⇧ ⌘ C", "quote, highlight, copy quote, copy link to highlight"],
  ["pasteAndGo", "Paste and Go", "⌥ ⌘ V", "paste and go, paste clipboard, open clipboard"],
  ["find", "Find…", "⌘ F", "find, search page, find in page"],
  ["toggleSidebar", "Hide Sidebar", "⌘ S", "sidebar, hide sidebar, show sidebar, toggle sidebar"],
  ["toggleToolbar", "Hide Toolbar", "⇧ ⌘ D", "toolbar, toggle hide show toolbar"],
  ["appearanceAutomatic", "Switch to Automatic Appearance", "", "switch automatic mode, automatic mode, system appearance, website appearance"],
  ["appearanceLight", "Switch to Light Mode", "", "switch light mode, light mode, light websites"],
  ["appearanceDark", "Switch to Dark Mode", "", "switch dark mode, dark mode, night mode, dark websites"],
  ["toggleDarkWebsites", "Dark Websites", "", "dark websites, adaptive dark mode, darken websites, force dark"],
  ["toggleDarkWebsiteForSite", "Dark Website for This Site", "", "dark website for this site, adaptive dark mode for this site, keep site light"],
  ["collapsePinned", "Collapse Pinned Tabs", "", "collapse pinned, expand pinned, hide pinned tabs, show pinned tabs, pinned"],
  ["readerMode", "Show Reader", "⌥ ⌘ R", "reader, reader mode, reading mode, reader view, article, read"],
  ["reload", "Refresh the Page", "⌘ R", "refresh, reload, reload page"],
  ["hardReload", "Force Refresh the Page", "⇧ ⌘ R", "force reload"],
  ["clearCache", "Clear Cache and Refresh", "", ""],
  ["clearCookies", "Clear Cookies and Refresh", "", ""],
  ["clearSiteData", "Clear Site Data and Refresh", "", "clear storage, clear local storage, reset site, site data"],
  ["openPasswords", "Open Passwords", "⌥ ⌘ P", "passwords, manage passwords, password manager, saved passwords, logins, keychain"],
  ["toggleDeveloperMode", "Toggle Developer Mode for this Site", "⌃ D", "developer mode, dev mode, enable developer mode, disable developer mode"],
  ["resetZoom", "Zoom to Actual Size", "⌘ 0", "reset zoom"],
  ["zoomIn", "Zoom In", "⌘ =", ""],
  ["zoomOut", "Zoom Out", "⌘ -", ""],
  ["viewSource", "View Source", "⌥ ⌘ U", ""],
  ["devTools", "Developer Tools", "⌥ ⌘ I", "devtools, inspect, console, debug tools"],
  ["cast", "Cast…", "", "cast, chromecast, airplay"],
  ["taskManager", "Open Task Manager", "", "task manager, memory, processes, manager, cpu, ram"],
  ["pictureInPicture", "Picture in Picture", "", "pip, picture in picture, pop out, popout, video"],
  ["addSplitView", "Add Split View", "⌃ ⇧ =", "split, split view, add split, create split view pane, new split view"],
  ["addRightSplit", "Add Right Split", "⇧ ⌘ ↑", "right split, split right, split horizontally"],
  ["addBottomSplit", "Add Bottom Split", "⇧ ⌘ ↓", "bottom split, split down, split vertically"],
  ["closeSplitPane", "Close this Split Pane", "⌃ ⇧ -", "close split, close pane, close split view"],
  ["separateFromSplit", "Separate Page from Split View", "", "separate, unsplit, separate from split view, separate tab"],
  ["expandSplitPane", "Expand Current Split", "", "expand, expand split view, maximize"],
  ["flipSplitOrientation", "Flip Split View Orientation", "", "vertical split, horizontal split, flip split"],
  ["editTheme", "Edit Theme…", "", "theme, color, emoji, edit space, edit space theme"],
  ["renameSpace", "Rename Space", "", "rename space, space name, edit space"],
  ["changeProfile", "Change Profile", "", "profile, change profile, set profile"],
  ["deleteSpace", "Delete Space…", "", "delete space, remove space"],
  ["SpaceLock.toggle", "Lock Space…", "⌃ ⌘ L", "lock, unlock, hide space, private space, touch id"],
  ["SpaceLock.remove", "Remove Space Lock", "", "remove lock, lock, unlock"],
  ["manageSpaces", "Manage Spaces…", "", "manage spaces, reorder spaces, space management, organize, toggle space manager, view spaces"],
  ["pinTab", "Pin/Unpin Tab", "⌘ D", "pin, unpin, save"],
  ["revealTab", "Reveal Tab in Sidebar", "⌃ Space", "reveal, find tab, show tab in sidebar, reveal in sidebar, go to current tab"],
  ["clearToday", "Clear Today", "⇧ ⌘ K", "clear, tidy, close unpinned tabs, clear tabs"],
  ["favoriteTab", "Add to Favorites", "", "favorite, top app"],
  ["joinNextMeeting", "Join Meeting", "⌃ ⌘ J", "join, meeting, video call, join next video conference"],
  ["renameTab", "Rename Tab…", "", "rename"],
  ["duplicateTab", "Duplicate Tab", "", "duplicate"],
  ["OpenTabInLittleWindow", "Open in Little Window", "", "open in little window, little window tab"],
  ["newGroupWithTab", "New Group with Tab", "", "new group, group tab"],
  ["newTabInGroup", "New Tab in Group", "⌥ ⌘ T", "tab in group, tab in folder"],
  ["resetTab", "Reset Pinned Tab", "", "reset, home"],
  ["muteTab", "Mute / Unmute Tab", "", "mute"],
  ["unloadTab", "Unload Tab", "", "unload, sleep, free memory, discard"],
  ["pauseAllMedia", "Pause All Media", "", "pause, pause all, stop music, stop video, media, silence"],
  ["resetSpaceTabs", "Reset all tabs in this Space", "", "reset all, reset pinned"],
  ["collapseAllFolders", "Collapse All Folders", "", "collapse folders, close folders"],
  ["expandAllFolders", "Expand All Folders", "", "expand folders, open folders"],
  ["manageExtensions", "Manage Extensions…", "", "manage extensions, chrome extensions, plugins"],
  ["openExtensions", "Open Extensions", "⌘ E", "extensions, site controls"],
  ["goBack", "Go Back", "⌘ [", "navigate back"],
  ["goForward", "Go Forward", "⌘ ]", ""],
  ["HistoryPage", "View History", "⌘ Y", ""],
  ["showArchive", "View Archive…", "", "archive, archived tabs, closed tabs"],
  ["clearArchive", "Clear Archive", "", "clear archive, delete archive"],
  ["openLibrary", "Open Library…", "⇧ ⌘ L", "library"],
  ["viewDownloads", "View Downloads…", "⇧ ⌘ J", "downloads"],
  ["viewBoosts", "View Boosts…", "", "boosts"],
  ["viewEasels", "View Easels…", "", "easels"],
  ["viewMedia", "View Media…", "", "media, screenshots, photos, captures, videos"],
  ["stayOnTop", "Stay On Top", "", "stay on top, float, always on top, pin window"],
  ["closeLittleWindows", "Close Little Windows", "", "close little"],
  ["settings", "Settings…", "⌘ ,", "preferences, settings"],
  ["quickActions", "Quick Actions…", "", "manage quick actions, aliases, url aliases"],
  ["editAdBlockFilters", "Edit Ad Block Filters…", "", "adblock, ad block, adblocker, block ads, block list, blocklist, filter list, my filters, custom filters"],
  ["shareCra", "Share Cra", "", "share cra, invite, invite a friend, gift, tell a friend, refer a friend, share with a friend, referral"],
  ["setDefaultBrowser", "Set as Default Browser", "", "default browser"],
  ["importData", "Import from Arc or Dia…", "", "import, arc, dia, bookmarks, transfer bookmarks, transfer settings, transfer logins, transfer passwords"],
  ["connectAgent", "Connect an Agent…", "", "agent, agents, mcp, claude, claude code, codex, cursor, ai agent"],
  ["rebuildArcProfiles", "Rebuild Profiles from Arc…", "", "profiles, arc profiles"],
  ["clearBrowsingData", "Clear Browsing Data…", "⇧ ⌘ ⌫", "clear history, delete history, clear browsing data, delete browsing data"],
  ["languageSettings", "Language Settings", "", "language, languages, preferred language, accept language"],
  ["checkForUpdates", "Check for Updates…", "", "update, upgrade, new version, download"],
  ["essentialShortcuts", "Essential Keyboard Shortcuts", "", "shortcuts, keyboard shortcuts, hotkeys, essential keyboard shortcuts"],
  ["releaseNotes", "Release Notes", "", "release notes, changelog, whats new, what's new, cra updates"],
  ["revealData", "Reveal Cra Data", "", "data folder, reveal data"],
  ["copyAppInfo", "Copy Cra Info", "", "version, copy info"],
];
// name, colour, where it searches
const SITES = [
  ['YouTube', '#e62117', 'https://www.youtube.com/results?search_query='], ['Wikipedia', '#33333c', 'https://en.wikipedia.org/w/index.php?search='],
  ['GitHub', '#24292f', 'https://github.com/search?q='], ['Reddit', '#e0440e', 'https://www.reddit.com/search/?q='],
  ['Google Maps', '#1a7f45', 'https://www.google.com/maps/search/'], ['Unsplash', '#111111', 'https://unsplash.com/s/photos/'],
];
const WEB = ['the web', '', 'https://duckduckgo.com/?q='];
// The feature that shows what an action is about
const ABOUT = {
  newSpace: 'spaces', editTheme: 'spaces', renameSpace: 'spaces', newBoost: 'boosts', viewBoosts: 'boosts', newEasel: 'easels', viewEasels: 'easels',
  capturePage: 'capture', captureFullPage: 'capture', capturePortrait: 'capture', viewMedia: 'library', openLibrary: 'library', viewDownloads: 'library',
  readerMode: 'reader', installApp: 'web-apps', notifyMe: 'notify-me', newProfile: 'profiles', changeProfile: 'profiles', newLittleWindow: 'little-windows',
  OpenTabInLittleWindow: 'little-windows', showArchive: 'today', HistoryPage: 'today', clearToday: 'tidy-tabs', find: 'ask-on-page', toggleSidebar: 'sidebar-right',
};
// The signs in front of the actions, by the app's list; every other action has the ⌘
const SIGNS = {
  command: '<path d="M6 6h4v4H6zM6 6H4.200A1.800 1.800 0 1 1 6 4.200zM10 6V4.200A1.800 1.800 0 1 1 11.800 6zM10 10h1.800A1.800 1.800 0 1 1 10 11.800zM6 10v1.800A1.800 1.800 0 1 1 4.200 10z"/>',
  search: '<circle cx="7.200" cy="7.200" r="4.700"/><path d="M10.700 10.700l3.300 3.300"/>',
  globe: '<circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2c-3.600 3.600-3.600 8.400 0 12M8 2c3.600 3.600 3.600 8.400 0 12"/>',
  brush: '<path d="M13.500 2.500L7 8.200l1.200 1.300zM6.200 9c-2.600 0-1.600 3-4 3.800 2.200 1.300 5.600.6 5.400-2.300z"/>',
  bell: '<path d="M3 11.500h10c-1.200-1.200-1.200-2.400-1.200-4.500a3.800 3.800 0 0 0-7.600 0c0 2.100 0 3.300-1.200 4.500zM6.700 13.800h2.600"/>',
  sparkles: '<path d="M6.500 3.500c.4 2.700 1.300 3.600 4 4-2.700.4-3.600 1.300-4 4-.4-2.700-1.300-3.600-4-4 2.700-.4 3.600-1.300 4-4zM12.200 1.800v3M10.700 3.300h3M12.500 11.200v3M11 12.700h3"/>',
  sun: '<circle cx="8" cy="8" r="2.900"/><path d="M8 1.300v1.400M8 13.300v1.400M1.300 8h1.400M13.300 8h1.400M3.300 3.300l1 1M11.700 11.700l1 1M12.700 3.300l-1 1M4.300 11.700l-1 1"/>',
  moon: '<path fill="currentColor" d="M13.300 9.800A5.800 5.800 0 0 1 6.200 2.700a5.800 5.800 0 1 0 7.100 7.100z"/>',
  page: '<path d="M4 1.800h5.200L12.500 5v9.200H4zM6.200 7.500h4M6.200 10.200h4"/>',
  trash: '<path d="M2.800 4h10.400M6 4V2.300h4V4M4 4l.7 9.700h6.600L12 4M6.700 6.500v4.800M9.300 6.500v4.800"/>',
  key: '<circle cx="5.200" cy="10.800" r="2.900"/><path d="M7.300 8.700l6-6M11 5l2 2M9 7l1.300 1.300"/>',
  lock: '<rect x="3.500" y="7" width="9" height="7" rx="1.600"/><path d="M5.300 7V4.700a2.700 2.700 0 0 1 5.400 0V7"/>',
  pause: '<path stroke-width="2.800" d="M5.200 3.700v8.600M10.800 3.700v8.600"/>',
  puzzle: '<path d="M2.500 5.500h3.200a1.700 1.700 0 1 1 3.100 0H12v3a1.700 1.700 0 1 1 0 3.100v2.200H2.500z"/>',
  bolt: '<path fill="currentColor" d="M9 1.800L3.800 9h3.700l-.8 5.200L12.200 7H8.400z"/>',
  hand: '<path d="M5 9V4a1 1 0 0 1 2 0V2.800a1 1 0 0 1 2 0V4a1 1 0 0 1 2 0v5l.700-1.200a1 1 0 0 1 1.800 1C12.500 11.500 11.800 14.200 8.500 14.200 5.800 14.200 5 12 5 9zM7 4v3.500M9 4v3.500"/>',
  gift: '<path d="M2 5h12v2.800H2zM3 7.800h10v6H3zM8 5v8.800M8 5C5 5 4 4 4.500 2.700S7.500 2.500 8 5c.500-2.500 3-3.600 3.500-2.300S11 5 8 5z"/>',
  cursor: '<path d="M6 5.500l7.500 3-3.200 1.300L9 13zM1.500 4.500h2.300M1.500 7.500h2.800M1.500 10.500h4"/>',
  down: '<circle cx="8" cy="8" r="6"/><path d="M8 4.900v6M5.500 8.600L8 11l2.500-2.400"/>',
  keyboard: '<rect x="1.300" y="4" width="13.400" height="8" rx="1.600"/><path d="M4 6.700h.1M6.700 6.700h.1M9.300 6.700h.1M12 6.700h.1M5 9.500h6"/>',
  clock: '<circle cx="8" cy="8" r="6"/><path d="M8 4.500V8l2.500 1.500"/>',
};
const SIGN_OF = {
  newBoost: 'brush', notifyMe: 'bell', appearanceAutomatic: 'sparkles', appearanceLight: 'sun', appearanceDark: 'moon', toggleDarkWebsites: 'moon',
  toggleDarkWebsiteForSite: 'moon', readerMode: 'page', clearCache: 'trash', clearCookies: 'trash', clearSiteData: 'trash', clearArchive: 'trash',
  clearBrowsingData: 'trash', openPasswords: 'key', 'SpaceLock.toggle': 'lock', 'SpaceLock.remove': 'lock', unloadTab: 'moon', pauseAllMedia: 'pause',
  manageExtensions: 'puzzle', quickActions: 'bolt', editAdBlockFilters: 'hand', shareCra: 'gift', connectAgent: 'cursor', languageSettings: 'globe',
  checkForUpdates: 'down', essentialShortcuts: 'keyboard', releaseNotes: 'clock',
};
const sign = name => svg(SIGNS[name] || SIGNS.command);
// The app's own arrow: a shaft of 10.7, arms of 5.5
const GO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.650 12h10.700M11.850 6.500l5.500 5.500-5.500 5.500"/></svg>';
// What to see first, before a letter is typed
const FIRST = ['@spaces', 'appearanceDark', '@boosts', 'addSplitView', '@little-windows', 'copyURL', 'zoomIn', 'pictureInPicture', 'shareCra'];
const PROMPT = 'Search or Enter URL…', TRY = ['dark mode', 'split', 'youtube', 'little window', 'zoom', 'copy link', 'translate', 'boost'];

const commandBar = page => {
  const card = page.closest('.peek-card,.pane'), inPane = card.matches('.pane'), box = document.createElement('div');
  box.className = 'cmd-room';
  box.innerHTML = `<div class="cmd"><div class="cmd-field"><span class="cmd-lead">${sign('search')}</span><span class="cmd-site" hidden></span>
      <input type="text" role="combobox" aria-expanded="true" aria-controls="cmd-list" aria-autocomplete="list" aria-label="Try the Command Bar" placeholder="${PROMPT}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">
      <span class="cmd-tab" hidden><span></span><kbd>Tab</kbd></span><button type="button" class="cmd-info" aria-label="About this bar">${svg('<circle cx="8" cy="8" r="6.700"/><path d="M7 7.300h1.200v3.700M6.700 11h3"/><path stroke-width="1.900" d="M8 4.900h.01"/>')}</button></div>
    <ul id="cmd-list" role="listbox" aria-label="What you can do"></ul></div><p class="cmd-say" role="status"></p>`;
  $('.peek-show', page).after(box);
  const bar = $('.cmd', box), lead = $('.cmd-lead', box), hint = $('.cmd-tab', box), field = $('input', box), list = $('ul', box), said = $('.cmd-say', box), chip = $('.cmd-site', box);
  let rows = [], at = 0, site = null, quiet = 0;

  const say = html => { said.innerHTML = html; box.classList.add('says'); clearTimeout(quiet); quiet = setTimeout(() => box.classList.remove('says'), 5000); };
  const visit = url => window.open(url, '_blank', 'noopener');
  const see = id => inPane ? Split.open(id) : Peek.go(id);
  const night = on => { page.classList.toggle('night', on); say(on ? 'Lights off. Type “light mode” to turn them on.' : 'Lights on.'); };
  const zoom = by => { const text = $('.peek-text', page), now = by ? Math.min(Math.max((+text.style.zoom || 1) + by, .7), 1.6) : 1; text.style.zoom = now; say(`Zoom: ${Math.round(now * 100)}%`); };
  const link = `${HOME}#peek/command-bar`, copied = text => copy(text).then(done => { field.focus(); say(done ? 'Copied. Paste it anywhere.' : `Copy it from here: ${link}`); });
  const again = () => { const video = $('.peek-frame video', page); if (video) video.currentTime = 0; };
  const DO = {
    appearanceDark: () => night(true), appearanceLight: () => night(false), appearanceAutomatic: () => night(matchMedia('(prefers-color-scheme: dark)').matches),
    toggleDarkWebsites: () => night(!page.classList.contains('night')), toggleDarkWebsiteForSite: () => night(!page.classList.contains('night')),
    zoomIn: () => zoom(.1), zoomOut: () => zoom(-.1), resetZoom: () => zoom(0),
    copyURL: () => copied(link), copyURLMarkdown: () => copied(`[Command Bar in Cra](${link})`), copyURLQuote: () => copied(`“One bar for everything.” ${link}`),
    share: () => $('.share', page).click(), shareCra: () => copied(HOME.replace(/[^/]*$/, '')),
    reload: () => { again(); say('Fresh as new.'); }, hardReload: () => location.reload(), print: () => print(),
    newTab: () => visit(HOME), newBlankWindow: () => visit(HOME), find: () => see('ask-on-page'),
    pauseAllMedia: () => { const button = $('.hold', page); if (button && !button.classList.contains('paused')) button.click(); say('Paused.'); },
    pictureInPicture: () => { const video = $('.peek-frame video', page); video?.requestPictureInPicture ? video.requestPictureInPicture().then(() => say('There it goes.'), () => see('pip')) : see('pip'); },
    releaseNotes: () => { location.href = 'whats-new.html'; }, checkForUpdates: () => { location.href = 'whats-new.html'; },
    essentialShortcuts: () => visit('https://crabrowser.app/shortcuts'), importData: () => visit('https://crabrowser.app/move-from-arc'),
    setDefaultBrowser: () => visit('https://crabrowser.app/download'), connectAgent: () => visit('https://crabrowser.app/agents'),
    ...inPane ? { closeTab: () => Split.end(), closeSplitPane: () => Split.end() }
      : { goForward: () => Peek.turn(1), goBack: () => Peek.turn(-1), closeTab: () => Peek.shut(), expandSplitPane: () => Peek.expand(),
        ...Object.fromEntries(['addSplitView', 'addRightSplit', 'addBottomSplit'].map(id => [id, () => { Peek.shut(true); Split.open('command-bar'); }])) },
  };

  // Everything it can find, and how well each fits what is typed: the start of its name, of a word in it, of another word for it
  const ALL = [
    ...ACTIONS.map(([id, title, keys, words]) => ({ id, title, keys, words: words.split(', '), ico: sign(SIGN_OF[id]), tile: true, run: () => DO[id] ? DO[id]() : ABOUT[id] ? see(ABOUT[id]) : say(`“${title.replace('…', '')}” needs the real thing. <a href="https://crabrowser.app/download">Get Cra →</a>`) })),
    ...Object.keys(FEATURES).filter(id => id !== 'command-bar').map(id => ({ id: `@${id}`, title: `${FEATURES[id][0]} - Cra`, words: [FEATURES[id][1].toLowerCase()], ico: icon(id), tab: true, run: () => see(id) })),
    ...SITES.map(one => ({ id: `~${one[0]}`, title: `Search ${one[0]}`, words: [one[0].toLowerCase()], site: one, ico: sign('search'), run: () => enter(one) })),
  ];
  const fits = (row, q) => {
    const title = row.title.toLowerCase();
    if (title.startsWith(q)) return 0;
    if (row.words.some(word => word === q)) return .5;
    if (title.includes(` ${q}`)) return 1;
    if (row.words.some(word => word.startsWith(q))) return 2;
    if (title.includes(q) || row.words.some(word => word.includes(` ${q}`))) return 3;
    return 9;
  };
  const offer = () => rows.find((row, i) => row.site && i < 4);
  const look = () => {
    const typed = field.value.trim(), q = typed.toLowerCase();
    if (site) rows = typed ? [{ title: typed, ico: sign('search'), run: () => visit(site[2] + encodeURIComponent(typed)) }] : [];
    else if (!q) rows = [...FIRST.map(id => ALL.find(row => row.id === id)), ...ALL.filter(row => !FIRST.includes(row.id))];
    else {
      rows = ALL.map((row, i) => [fits(row, q), i, row]).filter(([fit]) => fit < 9).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, , row]) => row);
      const url = /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(typed) && (/^https?:/i.test(typed) ? typed : `https://${typed}`);
      rows[url ? 'unshift' : 'push']({ title: typed, note: url ? '' : ' — Search the web', ico: sign(url ? 'globe' : 'search'), run: () => visit(url || WEB[2] + encodeURIComponent(typed)) });
    }
    list.replaceChildren(...rows.map((row, i) => {
      const li = document.createElement('li'), title = document.createElement('b');
      li.id = `cmd-${i}`;
      li.setAttribute('role', 'option');
      title.textContent = row.title;
      if (row.note) title.append(Object.assign(document.createElement('span'), { textContent: row.note }));
      li.className = row.tab ? 'tab' : row.tile ? 'act' : '';
      li.innerHTML = `<span class="cmd-ico">${row.ico}</span>${row.tab ? `<i>Switch to Tab</i><span class="cmd-go">${GO}</span>` : row.keys ? `<i>${row.keys.replaceAll(' ', '')}</i>` : ''}`;
      li.firstChild.after(title);
      return li;
    }));
    list.scrollTop = 0;
    // The bar is as tall as its rows, five at most
    bar.style.setProperty('--rows', Math.min(rows.length, 5));
    bar.classList.toggle('bare', !rows.length);
    const to = !site && typed && offer();
    hint.hidden = !to;
    if (to) hint.firstChild.textContent = `Search ${to.site[0]}`;
    pick(0);
  };
  const pick = (to, show) => {
    list.children[at]?.removeAttribute('aria-selected');
    at = rows.length ? (to + rows.length) % rows.length : 0;
    const row = list.children[at];
    row?.setAttribute('aria-selected', 'true');
    field.setAttribute('aria-activedescendant', row ? row.id : '');
    // The sign before the text is the one of the row that Return would run
    lead.innerHTML = row && field.value && !site ? rows[at].ico : sign('search');
    if (!show || !row) return;
    // A whole row at a time, without a slide
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
    else if (row.offsetTop + 50 > list.scrollTop + list.clientHeight) list.scrollTop = row.offsetTop + 50 - list.clientHeight;
  };
  // Site search: the bar takes the colour of the site
  const enter = one => {
    site = one;
    chip.hidden = !one;
    chip.textContent = one ? one[0] : '';
    one ? bar.style.setProperty('--pick', one[1]) : bar.style.removeProperty('--pick');
    // The bar dips, and the site's colour washes out from under it
    calm || bar.animate([{ scale: 1 }, { scale: .99 }, { scale: 1 }], 200);
    $('.cmd-glow', box)?.remove();
    if (one && !calm) {
      const glow = Object.assign(document.createElement('span'), { className: 'cmd-glow' });
      glow.style.background = one[1];
      bar.before(glow);
      glow.animate([{ filter: 'blur(0px)', opacity: 1 }, { filter: 'blur(75px)', opacity: 0 }], { duration: 1200, easing: 'ease-out' }).onfinish = () => glow.remove();
    }
    field.value = '';
    field.placeholder = one ? `Search ${one[0]}…` : PROMPT;
    look();
    field.focus();
  };
  const run = i => { const row = rows[i]; if (row) { pick(i); row.run(); } };

  $('.cmd-info', box).onclick = () => { field.focus(); say('Cra’s own bar, to try here. Type an action, a feature or a site, and press Return.'); };
  field.addEventListener('input', look);
  field.addEventListener('keydown', e => {
    if (e.isComposing) return;
    const move = { ArrowDown: 1, ArrowUp: -1 }[e.key], hit = offer();
    if (move) pick(at + move, true);
    else if (e.key === 'Enter') run(at);
    else if (e.key === 'Tab' && !e.shiftKey && !site && field.value && hit) enter(hit.site);
    else if (e.key === 'Escape' && (site || field.value)) enter(null);
    else if (e.key === 'Backspace' && site && !field.value) enter(null);
    else return;
    e.preventDefault();
    e.stopPropagation();
  });
  list.addEventListener('pointermove', e => { const li = e.target.closest('li'); if (li && e.pointerType === 'mouse' && +li.id.slice(4) !== at) pick(+li.id.slice(4)); });
  list.addEventListener('mousedown', e => e.preventDefault());
  list.addEventListener('click', e => { const li = e.target.closest('li'); if (li) run(+li.id.slice(4)); });
  look();

  // While nobody types, it says what could be
  if (calm) return;
  let word = 0, letter = 0, still = 0;
  const type = () => {
    if (!field.isConnected) return;
    if (field.value || site) return void setTimeout(type, 600);
    const text = TRY[word];
    if (still) { still--; } else if (++letter > text.length) { letter = 0; word = (word + 1) % TRY.length; } else if (letter === text.length) still = 22;
    field.placeholder = letter ? text.slice(0, letter) : PROMPT;
    setTimeout(type, letter ? 75 : 3200);
  };
  setTimeout(type, 3200);
};
