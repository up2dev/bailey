import { expect, test, vi } from "vitest"
import { reactive, ref, unref } from "vue"
import { toolsHelper } from "@/helpers/tools.helper.js"

vi.mock("@/i18n", () => ({ default: {} }))

const { openModal, closeModal, switchModal } = toolsHelper()

test.each([ref, reactive])("opens a modal with its data (%o)", (wrap) => {
  const modal = wrap({ state: false })
  openModal(modal, { items: [1] })
  expect(unref(modal)).toEqual({ state: true, items: [1] })
})

test("replaces the previous data when reopened", () => {
  const modal = ref({ state: false })
  openModal(modal, { items: [1] })
  closeModal(modal)
  openModal(modal, { items: [2] })
  expect(modal.value).toEqual({ state: true, items: [2] })
})

test("keeps the current data when opened without any", () => {
  const modal = ref({ state: false, items: [1] })
  openModal(modal)
  expect(modal.value).toEqual({ state: true, items: [1] })
})

test("closes a modal without clearing its data", () => {
  const modal = ref({ state: true, items: [1] })
  closeModal(modal)
  expect(modal.value).toEqual({ state: false, items: [1] })
})

test("switches from one modal to another with its data", () => {
  const from = ref({ state: true })
  const to = reactive({ state: false })
  switchModal(from, to, { items: [1] })
  expect(from.value).toEqual({ state: false })
  expect(to).toEqual({ state: true, items: [1] })
})
