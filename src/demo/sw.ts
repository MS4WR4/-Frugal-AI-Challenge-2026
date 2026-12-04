/// <reference lib="webworker" />
/**
 * Service Worker of the DEMO host only. The MUSE AI module never registers a Service Worker:
 * the host application owns it. docs/INTEGRATION.md explains the two rules a host needs.
 */
import { clientsClaim } from 'workbox-core';
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { CacheFirst, NetworkOnly } from 'workbox-strategies';

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: Array<{ url: string; revision: string | null }> };

// Rule 1 — app shell: the page, its scripts and styles are precached (museum content is in the bundle).
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html'), { denylist: [/^\/api\//] }));

// The optional cloud gateway is never cached.
registerRoute(({ url }) => url.pathname.startsWith('/api/'), new NetworkOnly());

// Rule 2 — lazily loaded, content-hashed chunks (the semantic worker) are cached on first use,
// so the Smart Engine also starts offline once the visitor has installed it.
registerRoute(
  ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/assets/'),
  new CacheFirst({ cacheName: 'demo-lazy-chunks' }),
);

void self.skipWaiting();
clientsClaim();
