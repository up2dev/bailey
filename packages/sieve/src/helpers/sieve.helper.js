import { computed, ref, shallowRef, triggerRef } from "vue"
import { columnLetter, guessHeader, suggestMapping } from "./columns.helper.js"
import { readTable } from "./table.helper.js"
import { cellText, checkRow } from "./values.helper.js"

const SAMPLES = 3
// Durée maximale d'une tranche de validation, pour garder la page fluide
const SLICE = 12

/**
 * État et actions de l'assistant. `target` : destination choisie (ref), `texts` : textes résolus (computed),
 * `onDone` : reçoit le rapport final. Appeler `dispose` au démontage.
 */
export function createSieve({ props, target, texts, onDone }) {
  const step = ref("source")
  const busy = ref(false)
  const error = ref("")

  // Tableau lu : { sheets, sheet, rows: [{ number, cells, values, errors }], width }.
  // Volumineux, donc non réactif en profondeur : triggerRef signale les corrections.
  const table = shallowRef(null)
  const header = ref(0)
  const mapping = ref([])
  const rows = shallowRef([])
  const shown = shallowRef([])
  const onlyErrors = ref(false)
  const report = shallowRef(null)

  // Champs renvoyés par la fonction `fields`, pour la destination `discoveredFor`
  const discovered = shallowRef([])
  const discoveredFor = ref()

  let source = null
  let reading = null
  let parsing = false
  let checking = 0
  let sending = null

  const decimal = computed(() => (props.locale === "fr" ? "," : "."))

  const targetLabel = computed(() => props.targets?.find(({ key }) => key === target.value)?.label ?? "")
  const ready = computed(() => !props.targets || Boolean(targetLabel.value))
  const known = computed(() => ready.value && (Array.isArray(props.fields) || discoveredFor.value === (target.value ?? "")))
  const fields = computed(() => {
    if (!known.value) return []
    return Array.isArray(props.fields) ? props.fields : discovered.value
  })

  const columns = computed(() => {
    if (!table.value) return []
    const { rows, width } = table.value
    const titles = rows[header.value]?.cells ?? []
    const data = rows.slice(header.value + 1, header.value + 51)
    return Array.from({ length: width }, (_, index) => ({
      title: String(titles[index] ?? "").trim() || texts.value.mapping.unnamed.replace("{0}", columnLetter(index)),
      samples: data
        .map(({ cells }) => texts.value.boolean[cells[index]] ?? cellText(cells[index], decimal.value).trim())
        .filter(Boolean)
        .slice(0, SAMPLES),
    }))
  })
  const mapped = computed(() =>
    fields.value
      .map((field) => ({ field, index: mapping.value.indexOf(field.key) }))
      .filter(({ index }) => index !== -1),
  )
  const missing = computed(() => fields.value.filter(({ key, required }) => required && !mapping.value.includes(key)))
  const dataCount = computed(() => (table.value ? table.value.rows.length - header.value - 1 : 0))
  const errorCount = computed(() => rows.value.reduce((count, { errors }) => count + (errors ? 1 : 0), 0))

  /** Lit un fichier ({ file }) ou des cellules collées ({ text }), puis propose l'association. */
  async function read(input) {
    reading?.abort()
    const controller = (reading = new AbortController())
    busy.value = true
    parsing = true
    error.value = ""
    try {
      const result = await readTable(input, controller.signal)
      parsing = false
      source = input
      table.value = result
      setHeader(0)
      step.value = "mapping"
    } catch ({ message }) {
      if (controller.signal.aborted) return
      parsing = false
      error.value = texts.value.errors[message] ?? texts.value.errors.unreadable
      busy.value = false
      return
    }
    await suggest(controller.signal)
  }

  /** Obtient au besoin les champs de la destination, puis propose l'en-tête et l'association. */
  async function suggest(signal) {
    busy.value = true
    error.value = ""
    if (ready.value && !known.value) {
      const key = target.value ?? ""
      try {
        const list = await props.fields(target.value, { signal })
        if (signal.aborted) return
        discovered.value = list
        discoveredFor.value = key
      } catch (reason) {
        if (signal.aborted) return
        error.value = `${texts.value.errors.fields} ${reason?.message ?? ""}`.trim()
      }
    }
    setHeader(guessHeader(table.value.rows, fields.value))
    busy.value = false
  }

  /** Après un changement de destination, ou pour redemander ses champs. */
  function refresh() {
    // Une lecture en cours demandera elle-même les champs de la destination
    if (!table.value || parsing || step.value === "report") return
    back("mapping")
    reading = new AbortController()
    return suggest(reading.signal)
  }

  const setSheet = (sheet) => read({ ...source, sheet })

  /** Ligne d'en-tête : position dans les lignes lues, -1 s'il n'y en a pas. */
  function setHeader(index) {
    header.value = index
    const titles = table.value.rows[index]?.cells ?? []
    mapping.value = suggestMapping(Array.from({ length: table.value.width }, (_, column) => titles[column]), fields.value)
  }

  /** Associe un champ à une colonne ("" pour l'ignorer) et le retire de toute autre colonne. */
  function setField(column, key) {
    mapping.value = mapping.value.map((current, index) => {
      if (index === column) return key
      return current === key ? "" : current
    })
  }

  const check = (row) => checkRow(row, mapped.value, { texts: texts.value.errors, decimal: decimal.value })

  async function review() {
    const id = ++checking
    const list = table.value.rows.slice(header.value + 1)
    busy.value = true
    try {
      let start = performance.now()
      for (const row of list) {
        check(row)
        if (performance.now() - start < SLICE) continue
        await new Promise((resolve) => setTimeout(resolve))
        if (id !== checking) return
        start = performance.now()
      }
      rows.value = list
      filter(false)
      step.value = "review"
    } finally {
      if (id === checking) busy.value = false
    }
  }

  /** La liste filtrée est figée : une ligne corrigée reste en place jusqu'au prochain filtrage. */
  function filter(active) {
    onlyErrors.value = active
    shown.value = active ? rows.value.filter(({ errors }) => errors) : rows.value.slice()
  }

  function edit(row, column, text) {
    row.cells[column] = text
    check(row)
    triggerRef(rows)
    triggerRef(shown)
  }

  function remove(row) {
    table.value = { ...table.value, rows: table.value.rows.filter((other) => other !== row) }
    rows.value = rows.value.filter((other) => other !== row)
    shown.value = shown.value.filter((other) => other !== row)
  }

  const patch = (changes) => (report.value = { ...report.value, ...changes })

  function submit() {
    const valid = rows.value.filter(({ errors }) => !errors)
    const labels = Object.fromEntries(fields.value.map(({ key, label }) => [key, label]))
    const ignored = rows.value
      .filter(({ errors }) => errors)
      .map(({ number, errors }) => ({
        number,
        message: Object.entries(errors)
          .map(([key, message]) => `${labels[key]} : ${message}`)
          .join(" ; "),
      }))
    report.value = { status: "sending", error: "", valid, total: valid.length, sent: 0, imported: 0, rejected: [], ignored }
    step.value = "report"
    return send()
  }

  /** Envoie les lots restants ; s'arrête sur une erreur, puis reprend au même lot (retry). */
  async function send() {
    const { signal } = (sending = new AbortController())
    patch({ status: "sending", error: "" })
    while (report.value.sent < report.value.total && !signal.aborted) {
      const { valid, sent, imported, rejected } = report.value
      const batch = valid.slice(sent, sent + props.batchSize)
      let refusals
      try {
        refusals = await props.submit(
          batch.map(({ values }) => ({ ...values })),
          { signal, target: target.value },
        )
        if (refusals && !Array.isArray(refusals)) throw new TypeError("submit: array expected")
      } catch (reason) {
        if (signal.aborted) break
        patch({ status: "failed", error: reason?.message ?? String(reason) })
        return
      }
      const reasons = new Map()
      for (const { index, message } of refusals ?? []) {
        if (batch[index]) reasons.set(index, [...(reasons.get(index) ?? []), message])
      }
      patch({
        sent: sent + batch.length,
        imported: imported + batch.length - reasons.size,
        rejected: [
          ...rejected,
          ...Array.from(reasons, ([index, list]) => ({
            number: batch[index].number,
            message: list.join(" ; "),
            values: batch[index].values,
          })),
        ],
      })
    }
    finish()
  }

  function cancel() {
    patch({ status: "cancelling" })
    sending.abort()
  }

  /** Termine l'import, y compris après un envoi suspendu. */
  function finish() {
    const { total, sent, imported, rejected, ignored } = report.value
    const unsent = total - sent
    patch({ status: unsent ? "cancelled" : "done", unsent })
    onDone({ target: target.value, imported, rejected, ignored, unsent })
  }

  /** Revient à une étape précédente, tant que l'import n'est pas lancé. */
  function back(target) {
    reading?.abort()
    checking++
    parsing = false
    busy.value = false
    error.value = ""
    step.value = target
  }

  function reset() {
    source = table.value = report.value = null
    rows.value = shown.value = []
    back("source")
  }

  function dispose() {
    checking++
    reading?.abort()
    sending?.abort()
  }

  return {
    step,
    targetLabel,
    ready,
    known,
    fields,
    busy,
    error,
    table,
    header,
    mapping,
    columns,
    mapped,
    missing,
    dataCount,
    rows,
    shown,
    onlyErrors,
    errorCount,
    report,
    decimal,
    read,
    refresh,
    setSheet,
    setHeader,
    setField,
    review,
    filter,
    edit,
    remove,
    submit,
    send,
    cancel,
    finish,
    back,
    reset,
    dispose,
  }
}
