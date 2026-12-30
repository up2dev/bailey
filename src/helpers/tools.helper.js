import { toRaw, unref } from "vue"
import { cloneDeep } from "lodash"
import i18n from "@/i18n"
import { formatDistanceToNow, formatDistanceToNowStrict } from 'date-fns'
import { fr, enUS } from 'date-fns/locale'

const dateFnsLocales = {
  fr: fr,
  en: enUS
}

export function toolsHelper(router, t) {
  function getReadableFileSizeString(fileSizeInBytes) {
    var i = -1
    var byteUnits = [" kB", " MB", " GB", " TB", "PB", "EB", "ZB", "YB"]
    do {
      fileSizeInBytes /= 1024
      i++
    } while (fileSizeInBytes > 1024)

    return Math.max(fileSizeInBytes, 0.1).toFixed(1) + byteUnits[i]
  }

  // Fait la mise à jour la valeur d'un paramètre de l'url
  async function updateQuery(queryParam) {
    const route = router.currentRoute.value
    let localParams = cloneObject(route.query)
    for (const key in queryParam) {
      localParams[key] = queryParam[key]
    }
    await router.push({ query: localParams })
    return localParams
  }

  // Supprime un paramètre de l'url
  async function deleteFromQuery(arrayParams) {
    const route = router.currentRoute.value
    let localParams = cloneObject(route.query)

    for (const param of arrayParams) {
      delete localParams[param]
    }

    await router.push({ query: localParams })
    return localParams
  }

  // Clone un oject en supprimant les références ("deep copy")
  function cloneObject(object) {
    return cloneDeep(toRaw(object))
  }

  // Formatte un booléen
  function displayBoolean(value, format = { trueText: t("data.yes"), falseText: t("data.no") }) {
    if (value === true) {
      return format.trueText
    }
    if (value === false) {
      return format.falseText
    }
    return "—"
  }

  // Calcule les initiales à partir d'une chaine ou d'un tableau
  function initials(value) {
    let initials = []
    let words = value

    if (typeof value === "string") {
      words = value.split(" ")
    }

    if (words && words.length > 0) {
      let word = words[0]
      if (word && word.length > 0) {
        initials.push(word.charAt(0))
      }

      if (words.length > 1) {
        let word = words[words.length - 1]
        if (word && word.length > 0) {
          initials.push(word.charAt(0))
        }
      }
    }

    if (initials.length === 1) {
      let word = words[0]
      if (word && word.length > 0) {
        initials.push(word.substring(1, 2))
      }
    }

    if (initials.length == 0) {
      initials = ["N", "A"]
    }

    return initials.join("")
  }

  function arrayDiff(newArray, oldArray, key = "id") {
    const updated = newArray.filter((x) => oldArray.find((item) => item[key] === x[key]))
    const deleted = oldArray.filter((x) => !newArray.find((item) => item[key] === x[key]))
    const added = newArray.filter((x) => !oldArray.find((item) => item[key] === x[key]))

    return {
      added,
      updated,
      deleted,
    }
  }

  function cleanObject(object) {
    let localObject = Object.fromEntries(
      Object.entries(object).filter(([, value]) => {
        // Garder si la valeur n'est pas vide
        if (typeof value === "string") {
          return value.trim() !== ""
        }
        if (Array.isArray(value)) {
          return value.length > 0
        }
        return value != null // retire null et undefined
      })
    )
    if (Object.keys(localObject).length > 0) {
      return localObject
    }
    return null
  }

  // Dates relatives (avec date-fns)
  function relativeDate(date, strict = true) {
    if (!date) return ''
    const currentLocale = dateFnsLocales[i18n.global.locale.value] || fr
    const formatDistance = strict ? formatDistanceToNowStrict : formatDistanceToNow

    return formatDistance(new Date(date), {
      addSuffix: true,
      locale: currentLocale
    })
  }

  // Modales de la forme { state, ...données } (ref ou reactive)
  function openModal(modal, payload = {}) {
    Object.assign(unref(modal), payload, { state: true })
  }

  function closeModal(modal) {
    unref(modal).state = false
  }

  function switchModal(from, to, payload = {}) {
    closeModal(from)
    openModal(to, payload)
  }

  return {
    cloneObject,
    updateQuery,
    deleteFromQuery,
    initials,
    displayBoolean,
    getReadableFileSizeString,
    arrayDiff,
    cleanObject,
    relativeDate,
    openModal,
    closeModal,
    switchModal,
  }
}
