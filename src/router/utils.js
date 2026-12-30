import i18n from "../i18n"

export const defaultLocale = import.meta.env.VITE_DEFAULT_LOCALE
export const supportedLocales = import.meta.env.VITE_SUPPORTED_LOCALES.split(",")
export const isMultiLocale = supportedLocales.length > 1

/**
 * Construit les params en incluant le locale uniquement
 * si l'app est multi-langue (route parente /:locale?)
 */
export const localeParams = (extra = {}) => {
  if (!isMultiLocale) return extra
  return { locale: i18n.global.locale.value, ...extra }
}

/**
 * Construit un objet de navigation avec le locale si nécessaire
 */
export const localeTo = (name, extra = {}) => ({
  name,
  params: localeParams(extra),
})
