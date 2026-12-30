<script setup>
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from "vue"
import SieveSource from "./SieveSource.vue"
import SieveMapping from "./SieveMapping.vue"
import SieveReview from "./SieveReview.vue"
import SieveReport from "./SieveReport.vue"
import { createSieve } from "../helpers/sieve.helper.js"
import { format, resolveMessages } from "../messages.js"

const STEPS = { source: SieveSource, mapping: SieveMapping, review: SieveReview, report: SieveReport }
const NAMES = Object.keys(STEPS)

const emit = defineEmits(["done"])
// Clé de la destination choisie (v-model:target facultatif)
const target = defineModel("target", { type: [String, Number], default: undefined })
const props = defineProps({
  // [{ key, label, required, type, options, synonyms, decimal, order, validate }],
  // ou (target) => les mêmes, éventuellement par une promesse : champs demandés à l'API
  fields: {
    type: [Array, Function],
    required: true,
  },
  // Destinations possibles (tables) : [{ key, label }], vide tant que l'application ne les connaît pas
  // (utilisateur non identifié, liste en cours de chargement). null : destination unique.
  targets: {
    type: Array,
    default: null,
  },
  // (rows, { signal, target }) => Promise<[{ index, message }]> : envoie un lot, renvoie ses refus
  submit: {
    type: Function,
    required: true,
  },
  batchSize: {
    type: Number,
    default: 500,
    validator: (value) => value > 0,
  },
  locale: {
    type: String,
    default: "fr",
  },
  messages: {
    type: Object,
    default: () => ({}),
  },
})

const heading = ref(null)
const texts = computed(() => resolveMessages(props.locale, props.messages))
const sieve = reactive(createSieve({ props, target, texts, onDone: (report) => emit("done", report) }))
const current = computed(() => NAMES.indexOf(sieve.step))
const t = (text, ...values) => format(text, props.locale, ...values)

// Une étape passée reste accessible tant que l'import n'est pas lancé
const reachable = (index) => index < current.value && sieve.step !== "report"

// Le titre de l'étape reçoit le focus : clavier et lecteurs d'écran repartent du début
watch(
  () => sieve.step,
  () => nextTick(() => heading.value?.focus()),
)
watch(target, sieve.refresh)
onBeforeUnmount(sieve.dispose)
</script>

<template>
  <section class="sieve" :aria-label="texts.title" :aria-busy="sieve.busy">
    <ol class="sieve__steps">
      <li
        v-for="(name, index) in NAMES"
        :key="name"
        class="sieve__step"
        :class="{ 'sieve__step--current': index === current, 'sieve__step--past': index < current }"
        :aria-current="index === current ? 'step' : undefined"
      >
        <button v-if="reachable(index)" type="button" @click="sieve.back(name)">{{ texts.steps[name] }}</button>
        <span v-else>{{ texts.steps[name] }}</span>
      </li>
    </ol>

    <h2 ref="heading" class="sieve__title" tabindex="-1">
      {{ texts.steps[sieve.step] }}{{ sieve.targetLabel && sieve.step !== "source" ? ` : ${sieve.targetLabel}` : "" }}
    </h2>
    <component
      :is="STEPS[sieve.step]"
      v-model:target="target"
      :sieve="sieve"
      :targets="targets"
      :texts="texts"
      :t="t"
    />
  </section>
</template>
