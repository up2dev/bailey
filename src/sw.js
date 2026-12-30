// Ajouté au service worker généré par vite-plugin-pwa (`importScripts`, vite.config.js)

self.addEventListener("push", (event) => {
  const { title, body, data } = event.data.json()
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(title, { body, icon: "/icon-192.png" }),
      self.navigator.setAppBadge?.(data.unread),
      refreshPages(),
    ]),
  )
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  event.waitUntil(openApp())
})

const getPages = () => self.clients.matchAll({ type: "window", includeUncontrolled: true })

async function refreshPages() {
  for (const page of await getPages()) page.postMessage({ type: "notification" })
}

async function openApp() {
  const [page] = await getPages()
  return page ? page.focus() : self.clients.openWindow("/")
}
