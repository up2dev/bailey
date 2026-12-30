<script setup>
import List from '@/components/list/List.vue'
import ListTabs from '@/components/list/ListTabs.vue'
import Input from '@/components/form/Input.vue'
import Checkbox from '@/components/form/Checkbox.vue'
import Select from '@/components/form/Select.vue'

import { ref, inject } from 'vue'
const { emitter } = inject('helpers')

const fakeDataHeaders = {
  'id': {
    label: 'ID',
    size: 'shrink',
    hidden: 'sm',
    sortable: true,
  },
  'userId': {
    label: 'User ID',
    sortable: true,
  },
  'title': {
    label: 'Titre',
    width: 32,
    sortable: true,
  },
  'completed': {
    label: 'Terminé',
    size: 'shrink',
    hidden: 'sm',
    align: 'right',
  },
}

const fakeData1 = ref([
  {
    "userId": 4589,
    "id": 1,
    "title": "Delectus aut autem",
    "completed": false
  },
  {
    "userId": 4196,
    "id": 2,
    "title": "Quis ut nam facilis et officia qui",
    "completed": false
  },
  {
    "userId": 8921,
    "id": 3,
    "title": "Fugiat veniam minus",
    "completed": false
  },
  {
    "userId": 7384,
    "id": 4,
    "title": "Et porro tempora",
    "completed": true
  },
  {
    "userId": 6729,
    "id": 5,
    "title": "Laboriosam mollitia et enim quasi adipisci quia provident illum, autem vel eum iure reprehenderit qui in ea voluptate velit esse quam nihil molestiae consequatur",
    "completed": false
  },
  {
    "userId": 9438,
    "id": 6,
    "title": "Qui ullam ratione quibusdam voluptatem quia omnis",
    "completed": false
  }
])
const fakeData2 = ref([
  {
    "userId": 1,
    "id": 1,
    "title": "Delectus aut autem",
    "completed": false
  },
  {
    "userId": 1,
    "id": 2,
    "title": "Quis ut nam facilis et officia qui",
    "completed": false
  },
  {
    "userId": 1,
    "id": 3,
    "title": "Fugiat veniam minus",
    "completed": false
  },
  {
    "userId": 1,
    "id": 4,
    "title": "Et porro tempora",
    "completed": true
  },
  {
    "userId": 1,
    "id": 5,
    "title": "Laboriosam mollitia et enim quasi adipisci quia provident illum, autem vel eum iure reprehenderit qui in ea voluptate velit esse quam nihil molestiae consequatur",
    "completed": false
  },
  {
    "userId": 1,
    "id": 6,
    "title": "Qui ullam ratione quibusdam voluptatem quia omnis",
    "completed": false
  }
])

const tabs = Array.from({ length: 16 }, (_, index) => ({ id: index + 1, name: `Statut numéro ${index + 1}` }))
const activeTab = ref(null)

emitter.on('list-dragend', async (item) => {
  console.log(item)
})
</script>

<template>
  <Section class="section--styleguide">
    <h2 id="list-tabs">List tabs <a href="#list-tabs" title="Direct link">#</a></h2>
    <ListTabs :items="tabs" allLabel="Tous" selectLabel="Statut" v-model="activeTab" />
  </Section>

  <Section class="section--styleguide">
    <h2 id="simple-list">Simple list (with no API) <a href="#simple-list" title="Direct link">#</a></h2>
    <List
      :headers="fakeDataHeaders"
      v-model="fakeData1"
      :isLoading="false"
      :hasPagination="false"
      :hasSearch="false"
      :hasFilters="false"
      hasClickOnRow
    >
    </List>
  </Section>

  <Section class="section--styleguide">
    <h2 id="selection-list">Selection list <a href="#selection-list" title="Direct link">#</a></h2>
    <List
      :headers="fakeDataHeaders"
      v-model="fakeData1"
      :isLoading="false"
      :hasPagination="false"
      :hasSearch="false"
      :hasFilters="false"
      hasGroupedActions
      highlightSelection
    >
      <template #slot-header-actions="{ items, clear }">
        <div class="list-item-selected-counter">{{ items.length }} élément(s) sélectionnés</div>
        <Btn
          text="Do multiple stuff"
          icon="smiley"
          action="main"
        />
        <Btn text="Tout désélectionner" action="alt" @click="clear" />
      </template>
    </List>
  </Section>

  <Section class="section--styleguide">
    <h2 id="draggable-list">Draggable list<a href="#draggable-list" title="Direct link">#</a></h2>
    <List
      :headers="fakeDataHeaders"
      v-model="fakeData2"
      :isLoading="false"
      :hasPagination="false"
      :hasSearch="false"
      hasDrag
      :hasFilters="false"
    >
    </List>
  </Section>

  <Section class="section--styleguide">
    <h2 id="input-list">Input list <a href="#input-list" title="Direct link">#</a></h2>
    <List
      :headers="fakeDataHeaders"
      v-model="fakeData1"
      :isLoading="false"
      :hasPagination="false"
      :hasSearch="false"
      :hasFilters="false"
    >

      <template #slot-row-userId="{ index }">
        <Select :name="`id_1_${index}`" :options="fakeData2" :options-label="['id']" />
      </template>

      <template #slot-row-title="{ index }">
        <Input :name="`id_2_${index}`" placeholder="This is the placeholder" />
      </template>

      <template #slot-row-completed="{ item, index }">
        <Checkbox label="Completed" hideLabel :name="`id_3_${index}`" required :items="[item]" toggle />
      </template>
    </List>

  </Section>
</template>
