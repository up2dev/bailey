import { inject, onBeforeUnmount, onMounted, reactive } from "vue"

const MENU_DESKTOP_MIN_WIDTH = 1200 // Même valeur que le breakpoint `$bp-desktop-menu`, en pixels
const SCROLL_DOWN_OFFSET = 5

// État de la page : loader et overlay globaux, menu mobile, position du défilement.
export function usePageState() {
  const { emitter } = inject("helpers")

  const state = reactive({
    hasOverlay: false,
    hasLoader: false,
    hasScrolledDown: false,
    scrollDirection: "none",
    hasMobileMenu: false,
    isMenuOpen: false,
    isAiOpen: false,
  })

  function closeMenu() {
    state.isMenuOpen = false
    state.hasOverlay = false

    // Referme aussi les sous-menus
    if (state.hasMobileMenu) {
      emitter.emit("panel-global", { action: "close-menu-dropdown", name: "ALL" })
    }
  }

  function toggleMenu() {
    if (state.isMenuOpen) {
      closeMenu()
    } else {
      state.isMenuOpen = true
      state.hasOverlay = true
    }
  }

  const onLoader = ({ status }) => (state.hasLoader = status === "loading")
  const onPanel = ({ action, name }) => {
    if (action !== "close") return
    if (name === "ai") state.isAiOpen = false
    else closeMenu()
  }

  let scrollPosition = 0
  const onScroll = () => {
    if (window.scrollY !== scrollPosition) {
      state.scrollDirection = window.scrollY > scrollPosition ? "down" : "up"
    }
    scrollPosition = window.scrollY
    state.hasScrolledDown = scrollPosition > SCROLL_DOWN_OFFSET
  }

  const onResize = () => (state.hasMobileMenu = window.innerWidth < MENU_DESKTOP_MIN_WIDTH)

  onResize()

  // Dès le setup : la première navigation émet avant le montage
  emitter.on("loader-global", onLoader)
  emitter.on("overlay-global", closeMenu)
  emitter.on("panel-global", onPanel)

  onMounted(() => {
    document.addEventListener("scroll", onScroll)
    window.addEventListener("resize", onResize)
  })

  onBeforeUnmount(() => {
    emitter.off("loader-global", onLoader)
    emitter.off("overlay-global", closeMenu)
    emitter.off("panel-global", onPanel)
    document.removeEventListener("scroll", onScroll)
    window.removeEventListener("resize", onResize)
  })

  return { state, toggleMenu, toggleAi: () => (state.isAiOpen = !state.isAiOpen) }
}
