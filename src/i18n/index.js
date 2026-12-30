import { createI18n } from 'vue-i18n'
import messages from '@intlify/unplugin-vue-i18n/messages'
import datetimeFormats from './datetimeFormats.js'
import numberFormats from './numberFormats.js'

let local = window.location.pathname.substring(1).split('/').shift()

const supportedLocales = import.meta.env.VITE_SUPPORTED_LOCALES.split(",")
if (supportedLocales.length == 1) {
  local = import.meta.env.VITE_DEFAULT_LOCALE
}

document.querySelector("html").setAttribute("lang", local)

const i18n = createI18n({
  legacy: false,
  locale: local ? local : import.meta.env.VITE_DEFAULT_LOCALE,
  fallbackLocale: import.meta.env.VITE_DEFAULT_LOCALE,
  globalInjection: true,
  datetimeFormats,
  numberFormats,
  messages
})
export default i18n
