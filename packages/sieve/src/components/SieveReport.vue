<script setup>
import { computed } from "vue"

// Au-delà, le détail complet reste disponible dans l'événement done
const LIMIT = 200

const props = defineProps({
  sieve: { type: Object, required: true },
  texts: { type: Object, required: true },
  t: { type: Function, required: true },
})
defineOptions({ inheritAttrs: false })

const report = computed(() => props.sieve.report)
const finished = computed(() => ["done", "cancelled"].includes(report.value.status))
const lists = computed(() =>
  ["rejected", "ignored"].map((name) => ({ name, rows: report.value[name] })).filter(({ rows }) => rows.length),
)
</script>

<template>
  <div v-if="!finished">
    <progress class="sieve__progress" :value="report.sent" :max="report.total" :aria-label="texts.steps.report" />
    <p class="sieve__status">{{ t(texts.report.progress, report.sent, report.total) }}</p>
  </div>

  <template v-if="report.status === 'failed'">
    <p class="sieve__alert" role="alert">{{ t(texts.report.failed, report.error) }}</p>
    <div class="sieve__actions">
      <button type="button" class="sieve__button" @click="sieve.finish()">{{ texts.report.stop }}</button>
      <button type="button" class="sieve__button sieve__button--main" @click="sieve.send()">
        {{ texts.report.retry }}
      </button>
    </div>
  </template>
  <div v-else-if="!finished" class="sieve__actions">
    <button type="button" class="sieve__button" :disabled="report.status === 'cancelling'" @click="sieve.cancel()">
      {{ report.status === "cancelling" ? texts.report.cancelling : texts.report.cancel }}
    </button>
  </div>

  <div role="status">
    <template v-if="finished">
      <p class="sieve__result">{{ texts.report[report.status] }}</p>
      <dl class="sieve__summary">
        <template v-for="name in ['imported', 'rejected', 'ignored', 'unsent']" :key="name">
          <div v-if="name === 'imported' || report[name].length || report[name] > 0">
            <dt>{{ texts.report[name] }}</dt>
            <dd>{{ t("{0}", report[name].length ?? report[name]) }}</dd>
          </div>
        </template>
      </dl>
    </template>
  </div>

  <template v-if="finished">
    <div v-for="{ name, rows } in lists" :key="name" class="sieve__scroll sieve__scroll--report">
      <table class="sieve__table">
        <caption>
          {{ texts.report[name] }}
        </caption>
        <thead>
          <tr>
            <th scope="col" class="sieve__line">{{ texts.report.line }}</th>
            <th scope="col">{{ texts.report.reason }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="{ number, message } in rows.slice(0, LIMIT)" :key="number">
            <th scope="row" class="sieve__line">{{ number }}</th>
            <td>{{ message }}</td>
          </tr>
        </tbody>
      </table>
      <p v-if="rows.length > LIMIT" class="sieve__hint">{{ t(texts.report.more, rows.length - LIMIT) }}</p>
    </div>
    <div class="sieve__actions">
      <button type="button" class="sieve__button sieve__button--main" @click="sieve.reset()">
        {{ texts.report.restart }}
      </button>
    </div>
  </template>
</template>
