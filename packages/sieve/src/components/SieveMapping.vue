<script setup>
import { computed } from "vue"

const HEADER_ROWS = 20

const target = defineModel("target", { type: [String, Number], default: undefined })
const props = defineProps({
  sieve: { type: Object, required: true },
  targets: { type: Array, default: null },
  texts: { type: Object, required: true },
  t: { type: Function, required: true },
})

const headers = computed(() =>
  props.sieve.table.rows.slice(0, HEADER_ROWS).map(({ number, cells }) => {
    const text = cells.filter((cell) => cell !== "").join(", ")
    return props.t(props.texts.mapping.headerOption, String(number), text.length > 60 ? `${text.slice(0, 60)}...` : text)
  }),
)
const problem = computed(() => {
  const { mapping } = props.texts
  if (!props.sieve.ready) return mapping.noTarget
  if (!props.sieve.known) return props.sieve.busy ? mapping.loading : ""
  if (props.sieve.dataCount < 1) return mapping.noRow
  if (props.sieve.missing.length) {
    return props.t(mapping.missing, props.sieve.missing.map(({ label }) => label).join(", "))
  }
  return props.sieve.mapped.length ? "" : mapping.noColumn
})
</script>

<template>
  <div class="sieve__bar">
    <label v-if="targets">
      {{ texts.mapping.target }}
      <select v-model="target">
        <option v-if="!sieve.ready" :value="target" disabled>{{ texts.mapping.choose }}</option>
        <option v-for="{ key, label } in targets" :key="key" :value="key">{{ label }}</option>
      </select>
    </label>
    <label v-if="sieve.table.sheets.length > 1">
      {{ texts.mapping.sheet }}
      <select :value="sieve.table.sheet" :disabled="sieve.busy" @change="sieve.setSheet($event.target.value)">
        <option v-for="sheet in sieve.table.sheets" :key="sheet">{{ sheet }}</option>
      </select>
    </label>
    <label>
      {{ texts.mapping.header }}
      <select :value="sieve.header" @change="sieve.setHeader(Number($event.target.value))">
        <option :value="-1">{{ texts.mapping.noHeader }}</option>
        <option v-for="(label, index) in headers" :key="index" :value="index">{{ label }}</option>
      </select>
    </label>
  </div>

  <div v-if="sieve.known" class="sieve__scroll">
    <table class="sieve__table">
      <thead>
        <tr>
          <th scope="col">{{ texts.mapping.column }}</th>
          <th scope="col">{{ texts.mapping.samples }}</th>
          <th scope="col">{{ texts.mapping.field }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(column, index) in sieve.columns" :key="index" :class="{ 'sieve__ignored': !sieve.mapping[index] }">
          <th scope="row">{{ column.title }}</th>
          <td class="sieve__samples">{{ column.samples.join(" · ") }}</td>
          <td>
            <select
              :value="sieve.mapping[index]"
              :aria-label="t(texts.mapping.fieldFor, column.title)"
              @change="sieve.setField(index, $event.target.value)"
            >
              <option value="">{{ texts.mapping.ignore }}</option>
              <option v-for="field in sieve.fields" :key="field.key" :value="field.key">
                {{ field.label }}{{ field.required ? " *" : "" }}
              </option>
            </select>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <p class="sieve__status" role="status">{{ problem }}</p>
  <p v-if="sieve.error" class="sieve__alert" role="alert">{{ sieve.error }}</p>
  <div class="sieve__actions">
    <button type="button" class="sieve__button" @click="sieve.back('source')">{{ texts.mapping.file }}</button>
    <button
      v-if="sieve.error && sieve.ready && !sieve.known"
      type="button"
      class="sieve__button sieve__button--main"
      @click="sieve.refresh()"
    >
      {{ texts.mapping.retry }}
    </button>
    <button
      v-else
      type="button"
      class="sieve__button sieve__button--main"
      :disabled="Boolean(problem) || sieve.busy || !sieve.known"
      @click="sieve.review()"
    >
      {{ texts.mapping.next }}
    </button>
  </div>
</template>
