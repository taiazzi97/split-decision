// The phone version without a connection: the first time, the browser keeps a copy of every file; from then on the
// game starts from that copy. A new version is fetched in the background while you play, and takes over the next
// time the game is opened. (tools/phone.sh puts it in place of Godot's own, which didn't keep the big files on the
// first visit, and fills in VERSION and FILES.)
const VERSION = '881d9525edabecd8';
const FILES = ["index.144x144.png", "index.180x180.png", "index.512x512.png", "index.apple-touch-icon.png", "index.audio.position.worklet.js", "index.audio.worklet.js", "index.html", "index.icon.png", "index.js", "index.manifest.json", "index.pck", "index.png", "index.wasm"];
const PREFIX = 'split-decision-';
const NAME = PREFIX + VERSION;

self.addEventListener('install', (event) => {
	event.waitUntil((async () => {
		const cache = await caches.open(NAME);
		await Promise.all(FILES.map(async (file) => {
			const answer = await fetch(file, { cache: 'no-cache' });   // (asks if its copy is still good before downloading again)
			if (!answer.ok) {
				throw new Error(file + ': ' + answer.status);
			}
			await cache.put(file, answer);
		}));
	})());
});

self.addEventListener('activate', (event) => {
	event.waitUntil(caches.keys().then((names) =>
		Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== NAME).map((name) => caches.delete(name)))));
});

self.addEventListener('fetch', (event) => {
	if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) {
		return;
	}
	event.respondWith((async () => {
		const cache = await caches.open(NAME);
		const kept = await cache.match(event.request.mode === 'navigate' ? 'index.html' : event.request, { ignoreSearch: true });
		return kept || fetch(event.request);
	})());
});
