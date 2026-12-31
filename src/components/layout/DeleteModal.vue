<script setup>
import Modal from '@/components/layout/Modal.vue'

import { useRouter, useRoute } from 'vue-router'
import { inject } from 'vue'
import { useI18n } from 'vue-i18n'

const { fetch, tools, emitter } = inject('helpers')

const router = useRouter()
const route = useRoute()
const { t } = useI18n()

// { state, items } : l'état d'ouverture et les éléments à supprimer
const modal = defineModel("data", { type: Object })

const props = defineProps({
  endpoint: {
    type: String,
  },
  to: {
    type: Object,
  },
  textItem: {
    type: Object,
    default: () => ({
      title: 'deleteModal.deleteElements',
      body: 'deleteModal.deleteElementsConfirm',
      alert: 'deleteModal.elementsDeleted',
    }),
  },
})

const emit = defineEmits(['deleted'])

async function deleteItems() {
  emitter.emit('loader-global', { status: 'loading' })
  const deleteArray = []

  for (const item of modal.value.items) {
    deleteArray.push(fetch.remove(props.endpoint + '/' + item.id))
  }

  Promise.all(deleteArray).then(async () => {
    emitter.emit('alert', {
      type: 'success',
      content: t(props.textItem.alert, modal.value.items.length),
    })
    emit('deleted')
    emitter.emit('list-refresh', route.query)
    router.push(props.to)
  }).catch(() => {
    emitter.emit('alert', {
      type: 'error',
      content: t('global.message.errorOccured'),
    })
  }).finally(() => {
    emitter.emit('loader-global', { status: 'loaded' })
    tools.closeModal(modal)
  })
}
</script>

<template>
  <Modal
    :title="$t(props.textItem.title, modal.items.length)"
    :active="modal.state" :data="modal.items"
    size="sm"
    @modal-close="tools.closeModal(modal)"
  >
    <template v-slot:modal-body="{ data }">
      <slot name="slot-body" :data="data">
        <template v-if="data.length > 0">
          <p>
            {{ $t(props.textItem.body, data.length) }}
          </p>
        </template>
      </slot>
    </template>

    <template v-slot:modal-footer>
      <Btn :text="$t('actions.cancel')" action="alt" @click="tools.closeModal(modal)" />
      <Btn :text="$t('actions.delete')" action="important" @click="deleteItems()" icon="delete" />
    </template>

  </Modal>
</template>
