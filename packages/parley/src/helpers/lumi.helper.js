/**
 * Connecteur pour un agent Lumi (https://github.com/gerard-loic/lumi).
 * Un connecteur est un objet { session, open, send, confirm, getUsage, upload, download, reset, close } : voir le README pour en écrire un autre.
 *
 * @param {string} url Adresse HTTP de l'agent
 * @param {() => object | Promise<object>} authorization Autorisations par service : { monService: { token } }
 * @param {string} profile Profil de l'agent
 * @param {() => string} language Langue de la session
 */
export function createLumi({ url, authorization, profile = "default", language }) {
  const base = url.endsWith("/") ? url : `${url}/`
  let token = null
  let socket = null

  async function request(method, path, { body, signal } = {}) {
    const isForm = body instanceof FormData
    const response = await fetch(new URL(path, base), {
      method,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body && !isForm && { "Content-Type": "application/json" }),
      },
      body: isForm || !body ? body : JSON.stringify(body),
      signal,
    })
    if (response.ok) return response

    const { detail } = await response.json().catch(() => ({}))
    const error = new Error(typeof detail === "string" ? detail : `HTTP ${response.status}`)
    error.expired = response.status === 401 && token !== null
    throw error
  }

  async function open({ onEvent, onClose }) {
    if (!token) {
      const body = { authorization: await authorization(), profile, language: language?.() }
      token = (await (await request("POST", "auth", { body })).json()).token
    }

    // Lit les réglages et vérifie la session : un refus du WebSocket n'indique pas sa cause au navigateur
    const settings = await (await request("GET", "auth")).json()

    await new Promise((resolve, reject) => {
      const ws = new WebSocket(`${base.replace(/^http/, "ws")}ws?token=${encodeURIComponent(token)}`)
      ws.onopen = () => {
        socket = ws
        resolve()
      }
      ws.onmessage = ({ data }) => onEvent(JSON.parse(data))
      ws.onclose = () => {
        if (socket !== ws) return reject(new Error("WebSocket connection refused"))
        socket = null
        onClose()
      }
    })

    // « attachements » : orthographe de l'API
    if (!settings.attachements) return { attachments: null }
    return {
      attachments: {
        extensions: settings.attachements_allowed_extensions,
        maxSize: settings.attachements_max_file_size_mb,
        maxFiles: settings.attachements_max_files,
      },
    }
  }

  function close() {
    if (!socket) return
    socket.onmessage = null
    socket.onclose = null
    socket.close()
    socket = null
  }

  return {
    // Jeton de la session, à redonner pour la reprendre
    get session() {
      return token
    },
    set session(value) {
      token = value
    },

    open,
    close,
    send: (message) => socket.send(JSON.stringify({ type: "message", message })),
    confirm: (option) => socket.send(JSON.stringify({ type: "confirmation", option })),

    /** Part consommée du quota mensuel (0 à 1), celle du plus avancé s'il y en a deux. null sans quota. */
    async getUsage() {
      const usage = await (await request("GET", "usage")).json()
      const ratios = [
        [usage.token_used, usage.token_limit],
        [usage.request_count, usage.request_limit],
      ].flatMap(([used, limit]) => (limit > 0 ? used / limit : []))
      return ratios.length ? Math.min(Math.max(...ratios), 1) : null
    },

    async upload(file, { signal }) {
      const body = new FormData()
      body.append("file", file)
      await request("POST", "files/upload", { body, signal })
    },

    /** Renvoie le contenu du fichier. */
    async download({ url: fileUrl }) {
      // Le jeton ne doit pas partir vers un autre site que l'agent
      if (new URL(fileUrl, base).origin !== new URL(base).origin) throw new Error("File outside of the agent")
      return (await request("GET", fileUrl)).blob()
    },

    async reset() {
      close()
      if (token) await request("DELETE", "auth").catch(() => {}) // Session déjà expirée
      token = null
    },
  }
}
