import mitt from "mitt"
import { createPinia } from "pinia"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { createApp, h, Suspense } from "vue"
import { createMemoryHistory, createRouter } from "vue-router"
import { formHelper } from "@/helpers/form.helper.js"
import { structureHelper } from "@/helpers/structure.helper.js"
import { toolsHelper } from "@/helpers/tools.helper.js"
import yup from "@/helpers/yup.helper.js"
import i18n from "@/i18n"
import { useAuthStore } from "@/stores/auth"
import MyProfileEditView from "@/views/starter/profile/MyProfileEditView.vue"
import UserAddEditView from "@/views/user/UserAddEditView.vue"

vi.mock("@/i18n", async () => {
  const { createI18n } = await import("vue-i18n")
  return { default: createI18n({ legacy: false, locale: "en", missingWarn: false, fallbackWarn: false }) }
})

const stub = vi.hoisted(() => () => ({ default: { render: () => null } }))
vi.mock("@/components/base/BtnBack.vue", stub)
vi.mock("@/components/form/Checkbox.vue", stub)
vi.mock("@/components/form/Input.vue", stub)
vi.mock("@/components/form/Select.vue", stub)
vi.mock("@/components/layout/DeleteModal.vue", stub)

const Btn = ({ text }) => h("button", { type: "button" }, text)
Btn.props = ["text", "action", "icon", "to"]

const roles = [{ id: 1, uid: "admin", permissions: [{ id: 1, uid: "user", routes: [] }] }]
const me = { id: 1, name: "Ada", surname: "Lovelace", email: "ada@example.com", is_active: true, roles }
const other = { ...me, id: 2, name: "Alan", surname: "Turing", email: "alan@example.com" }
// Réponse de l'API après modification : rôles sans leurs permissions
const renamed = (user) => ({ ...user, name: "Grace", surname: "Hopper", roles: [{ id: 1, uid: "admin" }] })

let app, emitter, fetch, router, authStore

beforeEach(async () => {
  vi.stubEnv("VITE_COOKIES_NAME", "test")
  vi.stubEnv("VITE_USE_STRUCTURE_CONFIG", "false")
  document.body.innerHTML = [
    "header-back-button",
    "header-title-mode",
    "header-title-text",
    "header-actions",
    "footer-actions",
  ]
    .map((name) => `<div id="teleport-content-${name}"></div>`)
    .join("")

  fetch = {
    get: vi.fn(async () => ({ data: [] })),
    post: vi.fn(async () => ({ data: { token: "token", expires_at: "2999-01-01", user: me } })),
    put: vi.fn(),
    store: vi.fn(),
  }
  emitter = { ...mitt(), emit: vi.fn() }
  router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/:locale?", name: "home", component: {} },
      { path: "/user/list", name: "user_list", component: {} },
      { path: "/user/:user_id/edit", name: "user_edit", component: {} },
      { path: "/profile/show", name: "profile_view", component: {} },
    ],
  })
})

afterEach(() => {
  app.unmount()
  vi.unstubAllEnvs()
})

// Crée l'application, connecte l'utilisateur puis affiche la vue demandée
async function start(View, path = "/") {
  app = createApp({ render: () => View && h(Suspense, null, { default: () => h(View) }) })
  app.use(createPinia()).use(router).use(i18n)
  app.provide("helpers", {
    fetch,
    emitter,
    yup,
    tools: toolsHelper(router, i18n.global.t),
    useForm: formHelper,
    useStructureHelper: structureHelper,
  })
  // eslint-disable-next-line vue/multi-word-component-names -- nom imposé par l'application
  app.component("Btn", Btn)
  app.component("BtnBack", stub().default).component("Loader", stub().default)
  authStore = app.runWithContext(useAuthStore)
  await authStore.login({})
  await router.push(path)
  app.mount(document.body.appendChild(document.createElement("main")))
}

async function editUser(user) {
  fetch.get.mockImplementation(async (endpoint) => ({ data: endpoint === `user/${user.id}` ? user : [] }))
  await start(UserAddEditView, `/user/${user.id}/edit`)
}

async function click(text) {
  const button = await vi.waitFor(() => {
    const found = [...document.querySelectorAll("button")].find((item) => item.textContent === text)
    expect(found).toBeDefined()
    return found
  })
  button.click()
}

const expectAlert = (type, content) =>
  vi.waitFor(() => expect(emitter.emit).toHaveBeenCalledWith("alert", { type, content }))

test("login keeps the roles with their permissions", async () => {
  await start()
  expect(authStore.user.roles).toEqual(roles)
})

test("refreshing the user data keeps the roles and permissions of the login", async () => {
  await start()
  authStore.refreshUserData(renamed(me))
  expect(authStore.user).toEqual({ ...me, name: "Grace", surname: "Hopper" })
})

test("saving my own user record updates the logged in user", async () => {
  fetch.store.mockResolvedValue({ meta: { success: true }, data: renamed(me) })
  await editUser(me)
  await click("user.views.save")
  await expectAlert("success", "user.views.updated")
  expect(authStore.user).toEqual({ ...me, name: "Grace", surname: "Hopper" })
})

test("saving another user record leaves the logged in user untouched", async () => {
  fetch.store.mockResolvedValue({ meta: { success: true }, data: renamed(other) })
  await editUser(other)
  await click("user.views.save")
  await expectAlert("success", "user.views.updated")
  expect(authStore.user).toEqual(me)
})

test("an API error leaves the logged in user untouched", async () => {
  fetch.store.mockRejectedValue({ data: { error: "Invalid data", fields: { email: ["Already taken"] } } })
  await editUser(me)
  await click("user.views.save")
  await expectAlert("error", "Invalid data")
  expect(authStore.user).toEqual(me)
})

test("saving my profile updates the name and avatar and keeps the permissions", async () => {
  fetch.put.mockResolvedValue({ meta: { success: true }, data: renamed(me) })
  await start(MyProfileEditView, "/profile/show")
  const avatar = () => document.querySelector(".user-avatar").textContent.trim()
  expect(avatar()).toBe("AL")
  await click("actions.save")
  await expectAlert("success", "profile.views.profileUpdated")
  expect(authStore.user).toEqual({ ...me, name: "Grace", surname: "Hopper" })
  await vi.waitFor(() => expect(avatar()).toBe("GH"))
})
