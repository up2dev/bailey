import { createApp } from "vue"
import { createPinia } from "pinia"
import i18n from "./i18n"
import mitt from "mitt"
import piniaPluginPersistedstate from "pinia-plugin-persistedstate"
import App from "./App.vue"
import { initRouter } from "./router"
import helpers from "./helpers/helpers.js"
import fileHelper from "./helpers/file.helper.js"
import { FocusTrap } from "focus-trap-vue"
import FloatingVue from "floating-vue"
import SvgIcon from "@/components/base/SvgIcon.vue"
import Btn from "@/components/base/Btn.vue"
import BtnBack from "@/components/base/BtnBack.vue"
import Container from "@/components/layout/Container.vue"
import Section from "@/components/layout/Section.vue"
import Loader from "@/components/layout/Loader.vue"


import "virtual:svg-icons-register"

const app = createApp(App)
const emitter = mitt()

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)
app.use(pinia)

const router = initRouter()
app.use(router)

app.use(i18n)
app.use(helpers, { router, emitter })
app.use(fileHelper)

// FOCUS TRAP
// See: https://github.com/posva/focus-trap-vue

app.component("FocusTrap", FocusTrap)

// FLOATING UI
// See: https://floating-vue.starpad.dev/

app.use(FloatingVue, {
  // Options: https://floating-vue.starpad.dev/guide/config#default-values
  // menu: {
  //   autoHide: false, // Prevents nested VMenu auto-closing (does it?)
  //   // triggers: ['hover', 'focus'],
  //   // popperTriggers: ['hover', 'focus'],
  //   delay: {
  //     show: 0,
  //     hide: 4000,
  //   },
  // },

  themes: {
    dropdown: {
      distance: 2,
      // Les options d'un Select et le calendrier sont affichés dans body : y cliquer ne ferme pas le menu qui les contient
      autoHide: ({ target }) => !target.closest(".v-popper__popper.v-popper--theme-select, .dp--menu-wrapper"),
    },
    select: {
      $extend: "dropdown",
      container: false, // Append Select's dropdown to its parent, not to the body
    },
    filters: {
      $extend: "dropdown",
    },
    tags: {
      $extend: "dropdown",
      triggers: ["click"],
    },
  },
})

// CLICK OUTSIDE
// Register a global custom directive called `v-click-outside`
// It fires the function passed as value, on click outside the element
// Ex: <div class="dropdown" v-click-outside="closeDropdown">

app.directive("click-outside", {
  beforeMount(el, binding) {
    el.clickOutsideEvent = (event) => {
      if (!(el === event.target || el.contains(event.target))) {
        // vnode.context[binding.expression](event) // Vue 2 syntax (I suppose)
        binding.value(event)
      }
    }
    document.body.addEventListener("click", el.clickOutsideEvent)
  },
  unmounted(el) {
    document.body.removeEventListener("click", el.clickOutsideEvent)
  },
})

// GLOBAL COMPONENTS

app.component("SvgIcon", SvgIcon)
app.component("Btn", Btn)
app.component("BtnBack", BtnBack)
app.component("Container", Container)
app.component("Section", Section)
app.component("Loader", Loader)

// ERROR HANDLER
// Catch des erreurs de l'app
if (import.meta.env.VITE_ACTIVE_ERROR_HANDLER !== "false") {
  app.config.errorHandler = (error, instance, info) => {
    emitter.emit("error-handler", { error, info })
  }
  window.addEventListener("error", (event) => {
    emitter.emit("error-handler", { error: event.error, info: "global error" })
  })

  if (import.meta.env.VITE_ACTIVE_PROMISE_ERROR_HANDLER !== "false") {
    window.addEventListener("unhandledrejection", (event) => {
      const error = event.reason
      emitter.emit("error-handler", { error, info: "unhandledrejection" })
      event.preventDefault()
    })
  }
}

// APP
app.mount("#app")
