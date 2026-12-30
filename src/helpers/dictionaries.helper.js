import structure from "@/config/structure.json"

// Endpoints XGET de la route "app" qui ne sont pas des dictionnaires
const EXCLUDED_ENDPOINTS = []

// Un dictionnaire = une permission XGET déclarée sur la route "app" de structure.json
export function getAppDictionaries() {
  const appRoute = structure.find(({ route }) => route === "app")

  return (appRoute?.api?.read ?? [])
    .filter((permission) => permission.endsWith(":XGET"))
    .map((permission) => permission.replace(":XGET", ""))
    .filter((endpoint) => !EXCLUDED_ENDPOINTS.includes(endpoint))
}

// Listes traduites : à appeler dans un computed ou un template pour suivre le changement de langue
export function getStates(t) {
  return [
    { id: 10, value: true, name: t("data.active") },
    { id: 1, value: false, name: t("data.inactive") },
  ]
}

// Palette "global" de _variables.scss, affichée avec les classes bg-global-N
export function getGlobalColors(t) {
  return Array.from({ length: 91 }, (_, index) => ({ id: index + 1, name: t(`color.${index + 1}`) }))
}

// Contient toujours la limite par défaut du projet
export function getPerPageOptions(defaultLimit) {
  return [...new Set([10, 25, 50, 100, defaultLimit])]
    .sort((a, b) => a - b)
    .map((value) => ({ id: value, name: String(value) }))
}
