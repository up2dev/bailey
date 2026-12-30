import { ref, inject, onUnmounted } from "vue"
import { useRoute } from "vue-router"
import LZString from "lz-string"

export function listHelper(headers, overideOptions = {}) {
  const { fetch, emitter } = inject("helpers")
  const useApiWrapper = ref(false)
  const filters = ref({})
  const filtersValues = ref({})
  const route = useRoute()
  const items = ref([])
  const meta = ref({})
  const isLoading = ref(true)
  const endpoint = ref("")
  const extraParams = ref(null)
  const extraHttpHeaders = ref(null)

  const handler = async (routeQuery) => {
    if (useApiWrapper.value) {
      await loadData(routeQuery)
    }
  }

  emitter.on("list-refresh", handler)

  onUnmounted(() => {
    emitter.off("list-refresh", handler)
  })

  const defaultOptions = {
    defaultSorting: "id.DESC",
    limit: import.meta.env.VITE_LIST_DEFAULT_LIMIT,
    forcedFilters: []
  }

  const options = { ...defaultOptions, ...overideOptions }

  function setForcedFilters(localForcedFilters) {
    options.forcedFilters = localForcedFilters
  }

  function setFiltersValues(localFiltersValues) {
    filtersValues.value = localFiltersValues
  }

  function formatQueryForApi(routeQuery, params) {
    let localRouteQuery = JSON.parse(JSON.stringify(routeQuery))
    const apiQueryString = getApiQueryString(routeQuery)

    if ("search" in localRouteQuery) {
      delete localRouteQuery.search
    }

    if ("filters" in localRouteQuery) {
      delete localRouteQuery.filters
    }

    if (apiQueryString.length > 0) {
      localRouteQuery.filters = apiQueryString
    }

    if (params?.with && params?.with.length > 0) {
      localRouteQuery.with = params.with.join(":")
    }

    localRouteQuery.limit = parseInt(routeQuery.limit) || params?.limit || options.limit


    if (!("sort" in routeQuery)) {
      if (options.defaultSorting != null) {
        localRouteQuery.sort = options.defaultSorting
      }
    }

    return localRouteQuery
  }

  function getApiQueryString(routeQuery) {
    let apiQueryString = ""
    const searchQueryArray = []

    if ("search" in routeQuery) {
      Object.entries(headers).forEach(([key]) => {
        if (headers[key]?.searchable) {
          if (headers[key]?.searchableFields) {
            headers[key]?.searchableFields.forEach((extraItem) => {
              searchQueryArray.push(`${extraItem}:ilk(%${routeQuery.search}%)`)
            })
          } else {
            searchQueryArray.push(`${key}:ilk(%${routeQuery.search}%)`)
          }
        }
      })
      apiQueryString = "[" + searchQueryArray.join("|u|") + "]"
    }

    if ("filters" in routeQuery) {
      apiQueryString += encodeFiltersForApi()
    }

    if (options.forcedFilters.length > 0) {
      if (apiQueryString != "") {
        apiQueryString += "|n|"
      }
      apiQueryString += options.forcedFilters.join("|n|")
    }

    return apiQueryString
  }

  const encodeFiltersForUrl = function () {
    const result = {}

    for (const key in filters.value) {
      let filterData = headers[key].filterData

      // Cas GTE / LTE — valeur simple
      if (filterData?.operator === 'GTE' || filterData?.operator === 'LTE') {
        if (filters.value[key] !== null && filters.value[key] !== undefined && filters.value[key] !== "") {
          result[key] = filters.value[key]
        }
        continue
      }

      // Cas RANGE — les valeurs sont des dates, pas des objets
      if (filterData?.operator === 'RANGE') {
        if (filters.value[key]?.length > 0) {
          result[key] = filters.value[key]
        }
        continue
      }

      // Cas YEAR — valeur simple
      if (filterData?.operator === 'YEAR') {
        if (filters.value[key]) {
          result[key] = filters.value[key]
        }
        continue
      }

      // Cas général — objets avec valueField/displayField
      let keysToKeep = [filterData.valueField, filterData.displayField].filter(Boolean)

      if (Array.isArray(filters.value[key]) && filters.value[key].length > 0) {
        result[key] = filters.value[key].map((item) => {
          const filteredItem = {}
          keysToKeep.forEach((k) => {
            if (k in item) filteredItem[k] = item[k]
          })
          return filteredItem
        })
      } else if (!Array.isArray(filters.value[key]) && filters.value[key]) {
        result[key] = filters.value[key]
      }
    }

    if (Object.keys(result).length == 0) {
      return null
    }

    return LZString.compressToEncodedURIComponent(JSON.stringify(result))
  }

  const pad = (n) => String(n).padStart(2, '0')

  function formatLocalDate(date, endOfDay = false) {
    const y = date.getFullYear()
    const m = pad(date.getMonth() + 1)
    const d = pad(date.getDate())
    return endOfDay
      ? `${y}-${m}-${d} 23:59:59`
      : `${y}-${m}-${d} 00:00:00`
  }

  const encodeFiltersForApi = function () {
    let localQueryString = ""
    const filtersQueryArray = []

    Object.entries(filters.value).forEach(([key]) => {
      let filterData = headers[key].filterData

      let filterName = `${key}`
      if (filterData?.relation) {
        filterName = `${filterData?.relation}.${filterData.valueField}`
      }

      // GTE
      if (filterData?.operator === "GTE") {
        if (filters.value[key] !== null && filters.value[key] !== undefined && filters.value[key] !== "") {
          filtersQueryArray.push(`${filterName}:gte(${filters.value[key]})`)
        }
      }

      // LTE
      if (filterData?.operator === "LTE") {
        if (filters.value[key] !== null && filters.value[key] !== undefined && filters.value[key] !== "") {
          filtersQueryArray.push(`${filterName}:lte(${filters.value[key]})`)
        }
      }

      // IN
      if (filterData?.operator === "IN") {
        const filterValue = filters.value[key]
          .map((item) => item[filterData.valueField])
          .join(",")

        if (filterValue) {
          filtersQueryArray.push(`${filterName}:in(${filterValue})`)
        }
      }

      // ILK
      if (filterData?.operator === "ILK") {
        if (filters.value[key]) {
          filtersQueryArray.push(`${filterName}:ilk(%${filters.value[key]}%)`)
        }
      }

      // ISBOOL
      if (filterData?.operator === "ISBOOL") {
        const filterVal = filters.value[key]

        // Normalise en tableau si ce n'est pas déjà le cas
        const filterArray = Array.isArray(filterVal) ? filterVal : [filterVal]

        for (const filterValue of filterArray) {
          const boolValue = typeof filterValue === 'object'
            ? filterValue[filterData.valueField]
            : filterValue

          filtersQueryArray.push(
            boolValue ? `${filterName}:ist()` : `${filterName}:isf()`
          )
        }
      }

      // RANGE (dates) — fix timezone + fix filterName → key
      if (filterData?.operator === "RANGE" && filterData?.isDate) {
        if (filters.value[key].length > 0) {
          let date = new Date(filters.value[key][0])
          date.setHours(0, 0, 0, 0)
          filtersQueryArray.push(`${filterName}:gte(${formatLocalDate(date)})`)
        }
        if (filters.value[key].length > 1) {
          let date = new Date(filters.value[key][1])
          date.setHours(23, 59, 59, 0)
          filtersQueryArray.push(`${filterName}:lte(${formatLocalDate(date, true)})`)
        }
      }

      // YEAR
      if (filterData?.operator === "YEAR") {
        if (filters.value[key]?.[0]) {
          const year = filters.value[key][0][filterData.valueField]
          const fieldName = filterData.fieldName ?? key
          filtersQueryArray.push(`${fieldName}:gte(${year}-01-01 00:00:00)`)
          filtersQueryArray.push(`${fieldName}:lte(${year}-12-31 23:59:59)`)
        }
      }
    })

    localQueryString += filtersQueryArray.join("|n|")

    return localQueryString
  }

  function setActiveFilters(queryFilters) {
    let queryString = JSON.parse(JSON.stringify(queryFilters))
    const decompressed = LZString.decompressFromEncodedURIComponent(queryString)
    const decodeQueryString = JSON.parse(decompressed)
    filters.value = decodeQueryString
  }

  function removeFilter(filterName, filterValue) {
    let filterData = headers[filterName].filterData

    if (filterData?.operator === 'RANGE') {
      delete filters.value[filterName]
      return
    }

    if (filterData?.operator === 'GTE' || filterData?.operator === 'LTE') {
      delete filters.value[filterName]
      return
    }

    // Une case à cocher (ISBOOL) donne un booléen, pas un tableau
    if (filterData?.deleteAll == true || !Array.isArray(filters.value[filterName])) {
      delete filters.value[filterName]
    } else {
      const index = filters.value[filterName].findIndex((item) => item === filterValue)
      filters.value[filterName].splice(index, 1)
      if (filters.value[filterName].length == 0) {
        delete filters.value[filterName]
      }
    }
  }

  async function apiWrapper(localEndpoint, localParams, httpheaders = []) {
    useApiWrapper.value = true
    endpoint.value = localEndpoint
    extraParams.value = localParams
    extraHttpHeaders.value = httpheaders

    if (route.query?.filters) {
      setActiveFilters(route.query?.filters)
    }

    await loadData(route.query)
  }

  async function loadData(routeQuery) {
    isLoading.value = true

    const params = formatQueryForApi(routeQuery, extraParams.value)

    fetch.setHeaders()
    if (extraHttpHeaders.value.length > 0) {
      extraHttpHeaders.value.forEach((header) => {
        for (const [key, value] of Object.entries(header)) {
          fetch.headers.value.delete(key)
          fetch.headers.value.append(key, value)
        }
      })
    }

    try {
      const response = await fetch.get(endpoint.value, params)
      items.value = response.data
      meta.value = response?.meta?.pagination
      emitter.emit("list-meta", meta.value)
    } finally {
      isLoading.value = false
    }
  }

  return {
    headers,
    filters,
    items,
    meta,
    isLoading,
    formatQueryForApi,
    getApiQueryString,
    setActiveFilters,
    setFiltersValues,
    setForcedFilters,
    removeFilter,
    apiWrapper,
    useApiWrapper,
    encodeFiltersForUrl,
  }
}
