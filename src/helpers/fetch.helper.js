import { ref } from 'vue'
import Cookies from 'js-cookie'
import i18n from "@/i18n"

export function fetchHelper(router, emitter, t) {

  const base_url = ref(import.meta.env.VITE_APP_ROOT_API)
  const url = ref({})
  const options = ref({})
  const headers = ref(null)
  const route = router.currentRoute.value
  let isOffline = false

  function setHeaders() {
    headers.value = new Headers()
    headers.value.append('Accept', 'application/json')
    headers.value.append('Content-Type', 'application/json')

    headers.value.append('Accept-Language', i18n.global.locale.value)
    headers.value.append('Content-Language', i18n.global.locale.value)

    if (Cookies.get(import.meta.env.VITE_COOKIES_NAME)) {
      let utapp = JSON.parse(Cookies.get(import.meta.env.VITE_COOKIES_NAME))
      if (utapp.token) {
        headers.value.append('Authorization', `Bearer ${utapp.token}`)
      }
    }
    return headers
  }

  function setUrl(endpoint, params) {
    url.value = new URL(base_url.value + endpoint)
    if (params) {
      Object.keys(params)
        .forEach((key) => url.value.searchParams.append(key, params[key]))
    }
    return url
  }

  // signal (get et post) : AbortSignal qui annule la requête. L'appelant gère alors les erreurs,
  // sans redirection vers les pages 403 et 404.
  function get(endpoint, params, handleErrors = true, signal) {

    if (headers.value === null) {
      setHeaders()
    }
    setUrl(endpoint, params)

    options.value = {
      method: 'GET',
      headers: headers.value,
      body: null,
      signal,
    }

    return fetchEndpoint(handleErrors && !signal)
  }

  function post(endpoint, data, params, signal) {
    setHeaders()
    setUrl(endpoint, params)

    options.value = {
      method: 'POST',
      headers: headers.value,
      body: JSON.stringify(data),
      signal,
    }

    return fetchEndpoint(!signal)
  }

  function put(endpoint, data, params) {
    setHeaders()
    setUrl(endpoint, params)

    options.value = {
      method: 'PUT',
      headers: headers.value,
      body: JSON.stringify(data),
    }

    return fetchEndpoint()
  }

  function store(endpoint, data, params) {
    if (route?.params?.update_id || data?.id) {
      endpoint += '/' + (route?.params?.update_id ? route?.params?.update_id : data.id)
      if (data?.id) {
        delete data['id']
      }
      return put(endpoint, data, params)
    } else {
      return post(endpoint, data, params)
    }
  }

  function patch(endpoint, data, params) {
    setHeaders()
    setUrl(endpoint, params)

    options.value = {
      method: 'PATCH',
      headers: headers.value,
      body: JSON.stringify(data),
    }

    return fetchEndpoint()
  }

  function remove(endpoint, data, params) {
    setHeaders()
    setUrl(endpoint, params)

    options.value = {
      method: 'DELETE',
      headers: headers.value,
      body: JSON.stringify(data),
    }

    return fetchEndpoint()
  }


  async function fetchEndpoint(handleErrors = true) {
    const params = { locale: i18n.global.locale.value }

    let response
    try {
      response = await fetch(url.value, options.value)
    } catch (error) {
      if (error.name === 'AbortError') throw error

      logError(error)
      stopLoader()
      // Une seule alerte par coupure, même si l'appel est répété
      if (!isOffline) emitter.emit('alert', { type: 'error', content: t('global.message.networkError'), duration: 6000 })
      isOffline = true
      error.isNetworkError = true
      throw error
    } finally {
      headers.value = null
    }

    isOffline = false
    const { status } = response
    if (!response.ok) stopLoader()

    // Fichier à télécharger, ou erreur sans contenu JSON (ex. page 500 du serveur)
    if (!response.headers.get("content-type")?.startsWith("application/json")) {
      if (!response.ok) throw new Error(`HTTP ${status}`)
      return response.blob()
    }

    const data = await response.json()
    if (response.ok) return data

    // Redirection en cours : la promesse reste en attente, l'appelant n'a rien à afficher
    if (status == 401) {
      window.location = router.resolve({ name: 'logout', params }).fullPath
      return new Promise(() => {})
    }
    if (handleErrors && (status == 403 || status == 404)) {
      router.push({ name: status == 403 ? 'forbidden' : 'notFound', params })
      return new Promise(() => {})
    }

    throw data
  }

  // Un appel en échec ne laisse pas l'écran bloqué par le chargement global
  function stopLoader() {
    emitter.emit('loader-global', { status: 'loaded' })
  }

  function logError(error) {
    const debug = {
      url: url.value,
      options: options.value,
      error
    }
    console.error('fetchHelper', debug)
  }

  return { setHeaders, setUrl, get, post, put, patch, store, remove, logError }
}
