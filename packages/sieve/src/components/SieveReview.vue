<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId } from "vue"
import { cellText, listOptions } from "../helpers/values.helper.js"

// Hauteur fixe des lignes : seules celles de la zone visible sont rendues
const ROW_HEIGHT = 40
const MARGIN = 8

const props = defineProps({
  sieve: { type: Object, required: true },
  texts: { type: Object, required: true },
  t: { type: Function, required: true },
})
defineOptions({ inheritAttrs: false })

const id = useId()
const viewport = ref(null)
const scrollTop = ref(0)
const height = ref(600)
const focused = ref(null)
const removed = ref("")

const range = computed(() => {
  const total = props.sieve.shown.length
  const count = Math.ceil(height.value / ROW_HEIGHT) + 2 * MARGIN
  const start = Math.max(0, Math.min(Math.floor(scrollTop.value / ROW_HEIGHT) - MARGIN, total - count))
  return { start, end: Math.min(total, start + count), total }
})
const visible = computed(() => props.sieve.shown.slice(range.value.start, range.value.end))
const validCount = computed(() => props.sieve.rows.length - props.sieve.errorCount)
// Erreur de la cellule active, affichée en toutes lettres sous le tableau
const message = computed(() => {
  if (!focused.value || !props.sieve.shown.length) return ""
  const { row, field } = focused.value
  const error = row.errors?.[field.key]
  return error ? `${props.t(props.texts.review.cell, field.label, String(row.number))} : ${error}` : ""
})

/** Choix d'un champ liste ou booléen, sinon null : la cellule est alors une saisie libre. */
function choices(field) {
  if (field.type === "list") return listOptions(field)
  if (field.type !== "boolean") return null
  return [true, false].map((value) => ({ value, label: props.texts.boolean[value] }))
}
const editors = computed(() => props.sieve.mapped.map(({ field, index }) => ({ field, index, options: choices(field) })))

const raw = (row, index) => cellText(row.cells[index], props.sieve.decimal)
const errorId = (row, field) => (row.errors?.[field.key] ? `${id}-${row.number}-${field.key}` : undefined)

/** Position de l'option choisie, "" si la valeur est vide ou hors liste. */
function selected(row, { field, options }) {
  const position = options.findIndex(({ value }) => value === row.values[field.key])
  return position === -1 ? "" : position
}

function choose(row, { index, options }, position) {
  props.sieve.edit(row, index, options[position]?.label ?? "")
}

/** Déplace le focus vers la même colonne d'une autre ligne, en la faisant défiler si besoin. */
async function focusRow(position, selector) {
  if (position < 0 || position >= range.value.total) return
  const { scrollTop: top, clientHeight } = viewport.value
  const headerHeight = viewport.value.querySelector("thead").offsetHeight
  const offset = position * ROW_HEIGHT
  if (offset < top) viewport.value.scrollTop = offset
  else if (offset + ROW_HEIGHT + headerHeight > top + clientHeight) {
    viewport.value.scrollTop = offset + ROW_HEIGHT + headerHeight - clientHeight
  }
  scrollTop.value = viewport.value.scrollTop
  await nextTick()
  viewport.value.querySelector(`[aria-rowindex="${position + 2}"] ${selector}`)?.focus()
}

function onKeydown(event, position, index) {
  const step = { ArrowUp: -1, ArrowDown: 1, Enter: 1 }[event.key]
  if (!step || event.isComposing) return
  event.preventDefault()
  focusRow(position + step, `[data-column="${index}"]`)
}

async function remove(row, position) {
  props.sieve.remove(row)
  removed.value = props.t(props.texts.review.removed, String(row.number))
  focused.value = null
  await nextTick()
  focusRow(Math.min(position, range.value.total - 1), "button")
}

function filter(event) {
  props.sieve.filter(event.target.checked)
  viewport.value.scrollTop = scrollTop.value = 0
}

const measure = () => (height.value = viewport.value.clientHeight || 600)
onMounted(() => {
  measure()
  window.addEventListener("resize", measure)
})
onBeforeUnmount(() => window.removeEventListener("resize", measure))
</script>

<template>
  <div class="sieve__bar">
    <p class="sieve__counts" role="status">
      <span>{{ t(texts.review.rows, sieve.rows.length) }}</span>
      <strong :class="{ 'sieve__count--error': sieve.errorCount }">{{ t(texts.review.errors, sieve.errorCount) }}</strong>
      <span class="sieve__sr">{{ removed }}</span>
    </p>
    <label>
      <input type="checkbox" :checked="sieve.onlyErrors" @change="filter" />
      {{ texts.review.onlyErrors }}
    </label>
  </div>
  <p :id="`${id}-hint`" class="sieve__hint">{{ texts.review.hint }}</p>

  <div
    ref="viewport"
    class="sieve__scroll sieve__scroll--rows"
    :style="{ '--sieve-row-height': `${ROW_HEIGHT}px` }"
    @scroll.passive="scrollTop = viewport.scrollTop"
  >
    <table class="sieve__table sieve__table--rows" :aria-rowcount="range.total + 1" :aria-describedby="`${id}-hint`">
      <thead>
        <tr aria-rowindex="1">
          <th scope="col" class="sieve__line">{{ texts.review.line }}</th>
          <th v-for="{ field } in editors" :key="field.key" scope="col">
            {{ field.label }}{{ field.required ? " *" : "" }}
          </th>
          <th scope="col" class="sieve__remove">
            <span class="sieve__sr">{{ texts.review.actions }}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="range.start" aria-hidden="true" :style="{ height: `${range.start * ROW_HEIGHT}px` }" />
        <tr v-for="(row, offset) in visible" :key="row.number" :aria-rowindex="range.start + offset + 2">
          <th scope="row" class="sieve__line">{{ row.number }}</th>
          <td v-for="editor in editors" :key="editor.field.key" :title="row.errors?.[editor.field.key]">
            <component
              :is="editor.options ? 'select' : 'input'"
              :value="editor.options ? selected(row, editor) : raw(row, editor.index)"
              :data-column="editor.index"
              :aria-label="t(texts.review.cell, editor.field.label, String(row.number))"
              :aria-invalid="Boolean(row.errors?.[editor.field.key])"
              :aria-describedby="errorId(row, editor.field)"
              @focus="focused = { row, field: editor.field }"
              @keydown="editor.options || onKeydown($event, range.start + offset, editor.index)"
              @input="editor.options || sieve.edit(row, editor.index, $event.target.value)"
              @change="editor.options && choose(row, editor, $event.target.value)"
            >
              <template v-if="editor.options">
                <!-- Valeur du fichier, vide ou absente de la liste -->
                <option value="">{{ selected(row, editor) === "" ? raw(row, editor.index) : "" }}</option>
                <option v-for="({ label }, position) in editor.options" :key="position" :value="position">
                  {{ label }}
                </option>
              </template>
            </component>
            <span v-if="row.errors?.[editor.field.key]" :id="errorId(row, editor.field)" class="sieve__sr">
              {{ row.errors[editor.field.key] }}
            </span>
          </td>
          <td class="sieve__remove">
            <button
              type="button"
              :aria-label="t(texts.review.remove, String(row.number))"
              :title="t(texts.review.remove, String(row.number))"
              @click="remove(row, range.start + offset)"
            >
              ×
            </button>
          </td>
        </tr>
        <tr
          v-if="range.end < range.total"
          aria-hidden="true"
          :style="{ height: `${(range.total - range.end) * ROW_HEIGHT}px` }"
        />
      </tbody>
    </table>
  </div>

  <p class="sieve__status sieve__status--error" aria-hidden="true">{{ message }}</p>
  <div class="sieve__actions">
    <button type="button" class="sieve__button" @click="sieve.back('mapping')">{{ texts.review.back }}</button>
    <button type="button" class="sieve__button sieve__button--main" :disabled="!validCount" @click="sieve.submit()">
      {{
        sieve.errorCount
          ? t(texts.review.submitIgnoring, validCount, sieve.errorCount)
          : t(texts.review.submit, validCount)
      }}
    </button>
  </div>
</template>
