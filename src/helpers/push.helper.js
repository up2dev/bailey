// Notifications sur l'appareil (Web Push), même application fermée.
// Actives en HTTPS ou sur localhost, après `npm run build` : il n'y a pas de service worker en développement.

export async function subscribePush(fetch, publicKey) {
  const { pushManager } = await navigator.serviceWorker.ready
  const subscription = await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey })
  await fetch.post("auth/notification/push", subscription)
}

// À la déconnexion : l'appareil ne reçoit plus les notifications de cet utilisateur
export async function unsubscribePush() {
  const registration = await navigator.serviceWorker?.getRegistration()
  const subscription = await registration?.pushManager?.getSubscription()
  await subscription?.unsubscribe()
  await clearPush()
}

// Retire les notifications affichées par le système, et la pastille de l'icône
export async function clearPush() {
  const registration = await navigator.serviceWorker?.getRegistration()
  const displayed = (await registration?.getNotifications?.()) ?? []
  displayed.forEach((notification) => notification.close())
  await setBadge(0)
}

export async function setBadge(count) {
  // Refusé tant que l'utilisateur n'a pas accepté les notifications (iOS)
  await navigator.setAppBadge?.(count).catch(() => {})
}
