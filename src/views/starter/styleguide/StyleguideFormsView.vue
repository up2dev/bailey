<script setup>
import Input from "@/components/form/Input.vue"
import InputUpload from "@/components/form/InputUpload.vue"
import Radio from "@/components/form/Radio.vue"
import Checkbox from "@/components/form/Checkbox.vue"
import Select from "@/components/form/Select.vue"
import Tag from "@/components/base/Tag.vue"
import MarkdownEditor from "@/components/form/MarkdownEditor.vue"
import imageUrl from "@/assets/img/static/no_image_available_300x300.jpg"
import KeyValue from "@/components/form/KeyValue.vue"
import DatePicker from "@/components/form/DatePicker.vue"
import { renderMarkdown } from "@up2dev/etch"

import { computed, inject, ref } from "vue"
import { useI18n } from "vue-i18n"
import { getGlobalColors } from "@/helpers/dictionaries.helper"

const { emitter, yup, useForm } = inject("helpers")

// InputUpload : fichiers envoyés à la soumission du formulaire
const uploadForm = useForm(
  yup.object().shape({
    attachments: yup.array().min(1, "Au moins un fichier est requis").required("Au moins un fichier est requis"),
  }),
)
const attachments = ref(null)
const archives = [{ name: "devis-2026.pdf", size: 182000 }]

function submitUpload() {
  uploadForm
    .validate()
    .then(async () => {
      try {
        await attachments.value.upload()
        emitter.emit("alert", { type: "success", content: "Fichiers envoyés" })
      } catch {
        emitter.emit("alert", { type: "error", content: "Certains fichiers n'ont pas pu être envoyés" })
      }
    })
    .catch(() => {
      // formulaire invalide : l'alerte est déjà émise par le form helper
    })
}

const { t } = useI18n()

const colors = computed(() => getGlobalColors(t))

const markdownTags = ["reunion", "client", "projet/etch", "urgent"]
const markdownValue = ref(`# Compte rendu de réunion

Note rédigée en **Markdown** : le texte peut être en *italique*, **gras**, ~~barré~~ ou contenir du \`code\`.
Une ligne qui se termine par une barre oblique inverse\\
force un retour à la ligne (deux espaces en fin de ligne aussi).

## Tags

Taper # pour l'autocomplétion, Ctrl + clic sur un tag pour le sélectionner : #reunion #client #projet/etch

## Liens

[Documentation Vue](https://vuejs.org), <https://vitejs.dev> ou https://developer.mozilla.org (Ctrl + clic pour ouvrir).

## Listes

- Point abordé
- Autre point
  - Sous-point

1. Première étape
2. Deuxième étape

- [ ] Envoyer le compte rendu
- [x] Réserver la salle

> Citation : les décisions sont validées en fin de réunion.

---

## Tableaux

| Tâche | Responsable | Échéance |
| :--- | :---: | ---: |
| Maquettes | Design | 15/01 |
| Intégration | Front | 30/01 |

<table>
<colgroup><col style="width: 40%"><col style="width: 30%"><col style="width: 30%"></colgroup>
<thead>
<tr><th>Statut</th><th>Lot 1</th><th>Lot 2</th></tr>
</thead>
<tbody>
<tr><td>Validé</td><td data-color="green-1" style="background-color: var(--etch-green-1, #dcfce7); color: #1f2937">Oui</td><td data-color="red-1" style="background-color: var(--etch-red-1, #fee2e2); color: #1f2937">Non</td></tr>
<tr><td>Commentaire</td><td colspan="2">Cellules fusionnées</td></tr>
</tbody>
</table>

## Image

![Illustration](${imageUrl})

## Code

\`\`\`js
const total = items.reduce((sum, item) => sum + item.price, 0)
\`\`\`

\`\`\`php
<?php
echo json_encode(["status" => "ok"]);
\`\`\`
`)

// Démos complémentaires du MarkdownEditor
const markdownShort = "## Titre\n\nDu texte en **gras** et en *italique*.\n\n- [ ] Une tâche\n- [x] Une tâche faite"
const markdownSimple = ref(markdownShort)
const markdownReadonly = ref(markdownShort)
const markdownEmpty = ref("")
const markdownInfo = ref("")
const markdownError = ref("")
const markdownEnglish = ref("## Title\n\nThe interface texts are in **English**.")
const markdownLinks = ref(
  "Un simple clic ouvre [ce lien](https://vuejs.org), ce tag #client et cette note[^1].\n\n[^1]: Note de bas de page.",
)
const markdownMessages = ref("Les textes de l'éditeur sont personnalisés : survoler les boutons.")
const markdownSourceValue = ref(markdownShort)
const markdownSource = ref(false)
const markdownDeferred = ref(
  "Les images insérées s'affichent tout de suite et ne sont envoyées qu'au clic sur le bouton.\n\n",
)
const markdownDeferredEditor = ref(null)
const markdownRendered = renderMarkdown(`${markdownShort}\n\n| Tâche | État |\n| --- | :---: |\n| Maquettes | Fait |`)

// Envoi différé : les images partent ici, comme à la soumission d'un formulaire
async function uploadDeferredImages() {
  try {
    const content = await markdownDeferredEditor.value.uploadPending()
    const count = (content.match(/!\[[^\]]*\]\([^)]+\)/g) ?? []).length
    emitter.emit("alert", { type: "success", content: `Contenu prêt à enregistrer (${count} image(s))` })
  } catch {
    emitter.emit("alert", { type: "error", content: "Échec de l'envoi des images" })
  }
}

const options1 = [
  {
    id: "0",
    name: "Option 1",
  },
  {
    id: "1",
    name: "Option 2",
  },
  {
    id: "2",
    name: "Option 3",
  },
]
const options2 = [
  {
    id: "0",
    name: "Option 1",
  },
  {
    id: "1",
    name: "Option 2",
  },
  {
    id: "2",
    name: "Option 3",
  },
  {
    id: "3",
    name: "Option 1",
  },
  {
    id: "4",
    name: "Option 2",
  },
  {
    id: "5",
    name: "Option 3",
  },
  {
    id: "6",
    name: "Option 1",
  },
  {
    id: "7",
    name: "Option 2",
  },
  {
    id: "8",
    name: "Option 3",
  },
  {
    id: "9",
    name: "Option 1",
  },
  {
    id: "10",
    name: "Option 2",
  },
  {
    id: "11",
    name: "Option 3",
  },
  {
    id: "12",
    name: "Option 1",
  },
  {
    id: "13",
    name: "Option 2",
  },
  {
    id: "14",
    name: "Option 3",
  },
  {
    id: "15",
    name: "Option 1",
  },
  {
    id: "16",
    name: "Option 2",
  },
  {
    id: "17",
    name: "Option 3",
  },
]

const options3 = [
  { id: "0", name: "Lime" },
  { id: "1", name: "Green" },
  { id: "2", name: "Emerald" },
  { id: "3", name: "Teal" },
  { id: "4", name: "Cyan" },
  { id: "5", name: "Cobalt" },
  { id: "6", name: "Indigo" },
  { id: "7", name: "Violet" },
  { id: "8", name: "Pink" },
  { id: "9", name: "Magenta" },
  { id: "10", name: "Crimson" },
  { id: "11", name: "Red" },
  { id: "12", name: "Orange" },
  { id: "13", name: "Amber" },
  { id: "14", name: "Yellow" },
  { id: "15", name: "Brown" },
  { id: "16", name: "Olive" },
  { id: "17", name: "Steel" },
  { id: "18", name: "Mauve" },
  { id: "19", name: "Sienna" },
  { id: "20", name: "Color with spaces" },
]

const options5 = [
  {
    name: "Old Man's War",
    author: {
      firstName: "John",
      lastName: "Scalzi",
    },
  },
  {
    name: "The Lock Artist",
    author: {
      firstName: "Steve",
      lastName: "Hamilton",
    },
  },
  {
    name: "HTML5",
    author: {
      firstName: "Remy",
      lastName: "Sharp",
    },
  },
  {
    name: "Right Ho Jeeves",
    author: {
      firstName: "P.D",
      lastName: "Woodhouse",
    },
  },
  {
    name: "The Code of the Wooster",
    author: {
      firstName: "P.D",
      lastName: "Woodhouse",
    },
  },
  {
    name: "Thank You Jeeves",
    author: {
      firstName: "P.D",
      lastName: "Woodhouse",
    },
  },
  {
    name: "The DaVinci Code",
    author: {
      firstName: "Dan",
      lastName: "Brown",
    },
  },
  {
    name: "Angels & Demons",
    author: {
      firstName: "Dan",
      lastName: "Brown",
    },
  },
  {
    name: "The Silmarillion",
    author: {
      firstName: "J.R.R",
      lastName: "Tolkien",
    },
  },
  {
    name: "Syrup",
    author: {
      firstName: "Max",
      lastName: "Barry",
    },
  },
  {
    name: "The Lost Symbol",
    author: {
      firstName: "Dan",
      lastName: "Brown",
    },
  },
  {
    name: "The Book of Lies",
    author: {
      firstName: "Brad",
      lastName: "Meltzer",
    },
  },
  {
    name: "Lamb",
    author: {
      firstName: "Christopher",
      lastName: "Moore",
    },
  },
  {
    name: "Fool",
    author: {
      firstName: "Christopher",
      lastName: "Moore",
    },
  },
  {
    name: "Incompetence",
    author: {
      firstName: "Rob",
      lastName: "Grant",
    },
  },
  {
    name: "Fat",
    author: {
      firstName: "Rob",
      lastName: "Grant",
    },
  },
  {
    name: "Colony",
    author: {
      firstName: "Rob",
      lastName: "Grant",
    },
  },
  {
    name: "Backwards, Red Dwarf",
    author: {
      firstName: "Rob",
      lastName: "Grant",
    },
  },
  {
    name: "The Grand Design",
    author: {
      firstName: "Stephen",
      lastName: "Hawking",
    },
  },
  {
    name: "The Book of Samson",
    author: {
      firstName: "David",
      lastName: "Maine",
    },
  },
  {
    name: "The Preservationist",
    author: {
      firstName: "David",
      lastName: "Maine",
    },
  },
  {
    name: "Fallen",
    author: {
      firstName: "David",
      lastName: "Maine",
    },
  },
  {
    name: "Monster 1959",
    author: {
      firstName: "David",
      lastName: "Maine",
    },
  },
]
</script>

<template>
  <Section class="section--styleguide">
    <h2 id="form-demo">Form demo <a href="#form-demo" title="Direct link">#</a></h2>

    <section class="form-section">
      <div class="grid grid--form">
        <div class="col">
          <h3 class="form-section-title">Who are you?</h3>
          <div class="form-section-text">We'e like to know you better!</div>
        </div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col">
              <Input name="id_2011" label="First name" />
            </div>
            <div class="col">
              <Input name="id_2012" label="Last name" />
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="form-section">
      <div class="grid grid--form">
        <div class="col">
          <h3 class="form-section-title">Form section with sub-header and info text</h3>
          <div class="form-section-text">
            Voluptatibus cum asperiores vero ipsam maxime labore doloribus error accusamus ut sunt quidem vel
            qui!
          </div>
        </div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col">[COL]</div>
            <div class="col">[COL]</div>
          </div>
        </div>
      </div>
    </section>
    <section class="form-section">
      <div class="grid grid--form">
        <div class="col">
          <h3 class="form-section-title">Span columns</h3>
        </div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col col--span-2">
              <Input name="id_2013" type="email" label="Your email" placeholder="john@doe.company.com" />
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="form-section">
      <div class="grid grid--form">
        <div class="col">
          <h3 class="form-section-title">Wrap columns (capped width grid)</h3>
        </div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col">
              <Input name="id_2014" label="Label 1" />
            </div>
            <div class="col">
              <Input name="id_2015" label="Label 2" />
            </div>
            <div class="col col--span-2">
              <Select name="foo" label="Should wrap" :options="options3" multiple with-tags search />
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="form-section">
      <div class="grid grid--form">
        <div class="col">
          <h3 class="form-section-title">Form section with key-values</h3>
          <div class="form-section-text">
            Voluptatibus cum asperiores vero ipsam maxime labore doloribus error accusamus ut sunt quidem vel
            qui!
          </div>
        </div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col">
              <KeyValue label="Example key" value="Example value" />
            </div>
            <div class="col">
              <KeyValue label="Example key" value="Example value" />
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="form-section">
      <div class="grid grid--form">
        <div class="col">
          <h3 class="form-section-title">Key-values</h3>
          <div class="form-section-text">Lorem ipsum dolor sit amet consectetur adipisicing elit.</div>
        </div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col col--span-2">
              <KeyValue
                label="Here comes the values"
                :value="[
                  'foo',
                  'lorem dolor sit amet',
                  'bar',
                  'baz',
                  'lorem',
                  'ipsum',
                  'dolor',
                  'sit',
                  'amet',
                ]"
                type="select"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  </Section>

  <Section class="section--styleguide">
    <h2 id="form-inputs">Form inputs <a href="#form-inputs" title="Direct link">#</a></h2>

    <div class="grid margin-bottom">
      <div class="col">
        <h3>Text input</h3>

        <Input name="id_1" label="Label" />

        <h3>Placeholder as label</h3>

        <Input name="id_2" placeholder="This is a bad practice!" />

        <h3>Not required</h3>

        <Input name="id_3" label="Label" :required="false" />

        <h3>Disabled</h3>

        <Input name="id_4" label="Label" disabled />

        <h3>Info and error texts</h3>

        <Input name="id_5" label="Label" text-info="This is the text info" />

        <Input
          name="id_6"
          label="Label"
          text-info="This is the info text"
          text-error="This field is required."
          error
        />

        <Input name="id_77823" label="Rich text info">
          <template v-slot:slot-text-info>
            This is the <a href="#">rich HTML</a> text info
            <SvgIcon name="info" size="xxs" class="icon--inline" />
          </template>
        </Input>

        <Input name="id_88" label="Both base and rich text info" text-info="Base text info">
          <template v-slot:slot-text-info>
            <a href="#">Rich HTML</a> slot overwrites the base text info
          </template>
        </Input>
      </div>

      <div class="col">
        <h3>Other simple input types</h3>

        <Input type="number" name="id_11" label="Number" />

        <Input
          type="number"
          name="id_1199"
          label="Number (with min, max and step)"
          :options="{
            step: 0.1,
            min: -1,
            max: 1,
          }"
        />

        <Input name="id_11990" label="Capped width input (lg)" capped-width="lg" />

        <Input name="id_11991" label="Capped width input (md)" capped-width="md" />

        <Input type="number" name="id_11992" label="Capped width input (sm)" capped-width="sm" />

        <Input type="number" name="id_11993" label="Capped width input (xs)" capped-width="xs" />

        <Input
          type="password"
          name="id_12"
          label="Password"
          text-info="Use the button to toggle visibility"
        />

        <Input type="email" name="id_13" label="Email" />

        <Input type="tel" name="id_14" label="Telephone" />

        <Input type="search" name="id_15" label="Search" />

        <Input type="url" name="id_16" label="URL" />
      </div>

      <div class="col">
        <h3>Checkbox, radio, toggle and 3-state checkbox</h3>

        <Checkbox name="id_231" :items="[{ id: 1, name: 'Check me!' }]" label="Checkbox (single)" />

        <Checkbox
          name="id_23"
          :items="[
            { name: 'Label 1', id: 1 },
            { name: 'Label 2 very very very very very very very long', id: 2 },
            { name: 'Label 3', id: 3 },
          ]"
          label="Checkbox (multiple)"
        />

        <Checkbox
          name="id_232"
          :items="[
            { name: 'Foo', id: 1 },
            { name: 'Bar', id: 2 },
            { name: 'Baz baz', id: 3 },
          ]"
          label="Checkbox (inline)"
          inputStyle="inline"
        />

        <h5>Checkbox (no - pseudo - labels)</h5>
        <Checkbox
          name="id_233"
          :items="[
            { name: 'The label above is just a title', id: 1 },
          ]"
          label="Checkbox (no label)"
          hideLabel
        />

        <Checkbox
          name="id_234"
          :items="[
            { name: 'Foo', id: 1 },
          ]"
          label="Checkbox (no real labels)"
          hideRealLabels
        />

        <Checkbox name="id_23178" :items="[{ id: 1, name: 'MD (default)' }]" label="Checkbox (sizes)" />
        <Checkbox name="id_23179" :items="[{ id: 1, name: 'SM' }]" size="sm" />
        <Checkbox name="id_23180" :items="[{ id: 1, name: 'XS' }]" size="xs" />

        <Checkbox
          name="id_321"
          :items="[{ id: 1, name: 'Toggle me!' }]"
          label="Toggle slider checkbox"
          toggle
        />

        <Checkbox
          name="id_3211"
          :items="[
            { name: 'Label 1', id: 1 },
            { name: 'Label 2 very very very very very very very long', id: 2 },
            { name: 'Label 3', id: 3 },
          ]"
          label="Toggle slider checkbox (multiple)"
          toggle
        />

        <Checkbox name="id_32111" :items="[true]" label="Boolean Toggle slider checkbox" toggle exitBoolean />

        <Checkbox
          name="id_2317878"
          :items="[{ id: 1, name: 'MD (default)' }]"
          label="Checkbox (sizes)"
          toggle
        />
        <Checkbox name="id_2317945" :items="[{ id: 1, name: 'SM' }]" size="sm" toggle />
        <Checkbox name="id_2318096" :items="[{ id: 1, name: 'XS' }]" size="xs" toggle />

        <Radio
          name="id_24"
          :items="[
            { name: 'Label 1', id: 1 },
            { name: 'Label 2 very very very very very very very long', id: 2 },
            { name: 'Label 3', id: 3 },
          ]"
          label="Radio"
        />

        <Radio
          name="id_241"
          :items="[
            { name: 'Label 1', id: 1 },
            { name: 'Label 2', id: 2 },
            { name: 'Label 3', id: 3 },
          ]"
          label="Radio (inline)"
          inputStyle="inline"
        />

        <Radio
          name="id_242374"
          :items="[
            { name: 'Size', id: 1 },
            { name: 'MD (default)', id: 2 },
          ]"
          label="Sizes"
          inputStyle="inline"
        />
        <Radio
          name="id_242345"
          :items="[
            { name: 'Size', id: 1 },
            { name: 'SM', id: 2 },
          ]"
          inputStyle="inline"
          size="sm"
        />
        <Radio
          name="id_242336"
          :items="[
            { name: 'Size', id: 1 },
            { name: 'XS', id: 2 },
          ]"
          inputStyle="inline"
          size="xs"
        />

        <Radio
          name="id_244"
          :items="[
            { name: 'Some', id: 1 }, // Unchecked (None)
            { name: 'None', id: 2 }, // Checked (All)
            { name: 'All', id: 3 }, // Mixed (Some)
          ]"
          label="3-state checkbox"
          tristate
        />

        <Radio
          name="id_245"
          :items="[
            { name: 'Some', id: 1 }, // Unchecked (None)
            { name: 'None', id: 2 }, // Checked (All)
            { name: 'All', id: 3 }, // Mixed (Some)
          ]"
          label="3-state checkbox (no labels)"
          tristate
          tristateNoLabels
        />
      </div>

      <div class="col">
        <h3>Other input types</h3>

        <Input type="textarea" name="id_22" label="Textarea" />

        <Input type="date" name="id_17" label="Date" />

        <Input type="time" name="id_18" label="Time" />

        <Input type="color" name="id_19" label="Color" />

        <Input type="range" name="id_20" label="Range" />

        <h4>Rich date picker</h4>

        <DatePicker
          name="id_datepicker_1"
          label="Datepicker label"
          placeholder="Choose date range"
          text-info="Some more infos about the datepicker"
        />
      </div>

      <div class="col">
        <h3>Before and after elements</h3>

        <Input name="id_7" label="Label" input-before="Before" />

        <Input name="id_8" label="Label" input-after="mL/s" />

        <Input name="id_9" label="Label" input-before="Price" input-after="€" />

        <h5>Icons as before and after</h5>

        <Input name="id_97" label="Label" input-icon-before="edit" />

        <Input name="id_98" label="Label" input-icon-after="settings" />

        <hr />

        <h3>Fieldset and legend</h3>

        <fieldset>
          <legend>This is a fieldset legend</legend>
          <Input name="id_111" label="Login" />
          <Input name="id_112" type="password" label="Password" />
        </fieldset>
      </div>

      <div class="col col--span-3">
        <h3>GDPR checkbox</h3>

        <Checkbox
          name="id_2313"
          class="max-width-sm"
          :items="[
            {
              id: 1,
              name: `You are signing up to receive offers, promotions and other commercial messages. You may unsubscribe at any time. You can change your mind at any time by clicking the unsubscribe link in the footer of any email you receive from us, or by contacting us at <a href=&quot;mailto:john.doe@foobar.com&quot;>john.doe@foobar.com</a>.`,
            },
            { id: 2, name: `Subscribe to our newsletter (<a href=&quot;#&quot;>see an example</a>)` },
          ]"
          label="Personal datas and privacy"
        />
      </div>
    </div>

    <h2 id="select">Select <a href="#select" title="Direct link">#</a></h2>

    <div class="grid margin-bottom">
      <div class="col">
        <h3>Basic select</h3>

        <Select name="foo" label="This is a select" :options="options1" />
        <Select name="bar" label="Required select" :options="options1" />
        <Select name="barr" label="Select with custom placeholder" :options="options1" placeholder="Select some stuff" />
        <Select name="baz" label="Select with info text" text-info="Info message" :options="options1" />
        <Select name="foobar" label="Select with many options (and duplicates)" :options="options2" />
      </div>

      <div class="col">
        <h3>Select states</h3>

        <Select name="foo" label="Select in error" text-error="Error message!" :options="options1" />
        <Select name="foo" label="Disabled select" :options="options1" disabled />
      </div>

      <div class="col">
        <h3>Multiple select</h3>

        <Select name="foo" label="This is a multi-select" :options="options1" multiple />
        <Select
          name="foo"
          label="Multi-select with custom texts"
          :options="options3"
          multiple
          search
          placeholder="Choose a mouse model"
          placeholderSearch="Search by mouse name"
          textSelectedSingular="One mouse selected"
          textSelectedPlural="mice selected"
          textMultipleChoices="Choose as many as you wish"
        />
        <Select name="foo" label="Without checkbox icons" :options="options3" multiple :with-icons="false" />
        <Select name="foo" label="With tags" :options="options3" multiple with-tags />
      </div>

      <div class="col">
        <h3>Searchable select</h3>

        <Select name="foo" label="This is a searchable select" :options="options3" search />
        <Select name="foo" label="Searchable, multiple select" :options="options3" search multiple />
        <Select name="foo" label="Searchable select with no result" :options="[]" search />
        <Select
          name="foo"
          label="Levenshtein fuzzy-like search"
          :options="options5"
          value-field="name"
          search
          :search-options="{
            type: 'fuzzy',
          }"
        />
        <Select
          name="fooapi"
          label="API search"
          :options="[]"
          search
          searchEndpoint="user"
          :searchOptions="{
            type: 'api',
            caseSensitive: false,
            searchIn: ['name'],
          }"
        />
      </div>

      <div class="col">
        <h3>Select with tags</h3>

        <Select name="foo" label="Multiple select" :options="options3" multiple with-tags />
        <Select
          name="foo"
          label="Multiple select without checkbox icons"
          :options="options3"
          multiple
          with-tags
          :with-icons="false"
        />
        <Select
          name="foo"
          label="Searchable, multiple select"
          :options="options3"
          multiple
          with-tags
          search
        />
      </div>

      <div class="col">
        <h3>Color select</h3>

        <Select name="color" label="Global palette" :options="colors" search>
          <template #slot-option="{ item }">
            <Tag :text="item.name" :color="`global-${item.id}`" />
          </template>
          <template #slot-select-value="{ item }">
            <Tag :text="item[0].name" :color="`global-${item[0].id}`" />
          </template>
        </Select>
      </div>
    </div>

    <h2 id="key-values">Key-values <a href="#key-values" title="Direct link">#</a></h2>

    <div class="grid margin-bottom">
      <div class="col">
        <h3>Simple text value</h3>

        <KeyValue label="Example key" value="Example value" />

        <h3>Textarea value</h3>

        <KeyValue
          label="My key"
          value="Lorem ipsum dolor sit amet, consectetur adipisicing elit. Eum harum commodi hic recusandae iure, labore nisi quaerat saepe totam ab doloribus, corrupti, illum quibusdam modi! Illo tempora quo incidunt provident."
        />

        <h3>Checkbox value (single)</h3>
        <KeyValue label="Checkbox label" checked type="checkbox" />

        <h3>Checkbox value (multiple)</h3>
        <KeyValue label="Checkbox label" :value="['foo', 'bar', 'baz']" type="checkbox" />

        <h3>Radio value</h3>
        <KeyValue label="My key" value="My value" type="radio" />
      </div>

      <div class="col">
        <h3>Select value (single)</h3>
        <KeyValue label="My key" value="My value" type="select" />

        <h3>Select value (multiple)</h3>
        <KeyValue
          label="My key"
          :value="['foo', 'lorem dolor sit amet', 'bar', 'baz', 'lorem', 'ipsum', 'dolor', 'sit', 'amet']"
          type="select"
        />

        <h3>Date and time values</h3>
        <KeyValue label="Date value" :value="new Date()" type="date" />
        <KeyValue label="Time value" value="13:37" type="time" />

        <h3>File and image values</h3>
        <KeyValue label="File value" value="my-file.xls" type="file" />
        <KeyValue label="Image value" value="my-pic.jpg" type="image" />
      </div>

      <div class="col">
        <h3>Default values</h3>
        <KeyValue label="Default value" />
        <KeyValue label="Default value override" default="Another default value" />

        <h3>Slot value</h3>
        <KeyValue label="Example key">
          Example slot value
        </KeyValue>

        <h3>Success and error values</h3>
        <KeyValue label="Success value" value="All right" success />
        <KeyValue label="Error value" value="Very bad" error />

        <h3>Hidden value</h3>
        <KeyValue label="Example key" value="Example value" hidden />
      </div>
    </div>

    <h2 id="form-layout">Form layout <a href="#form-layout" title="Direct link">#</a></h2>

    <h3>Block form - block inputs</h3>

    <div class="grid margin-bottom">
      <div class="col">
        <Input name="id_100" label="Label" />
      </div>
      <div class="col">
        <Input name="id_101" label="Label" />
      </div>
      <div class="col">
        <Radio
          name="id_2411"
          :items="[
            { name: 'Label 1', id: 'value-1' },
            { name: 'Label 2', id: 'value-2' },
          ]"
          label="Radio (inline)"
          inputStyle="inline"
        />
      </div>
      <div class="col">
        <Checkbox name="id_2311" :items="[{ id: 1, name: 'I\'m a checkbox' }]" label="Checkbox" />
      </div>
    </div>

    <h3>Block form - inline inputs</h3>

    <div class="grid margin-bottom">
      <div class="col">
        <Input name="id_200" label="Label" inline />
      </div>
      <div class="col">
        <Input name="id_201" label="Label" inline />
      </div>
      <div class="col">
        <Radio
          name="id_2411"
          :items="[
            { name: 'Label 1', id: 'value-1' },
            { name: 'Label 2', id: 'value-2' },
          ]"
          label="Radio (inline)"
          inputStyle="inline"
          inline
        />
      </div>
      <div class="col">
        <Checkbox name="id_2312" :items="[{ id: 1, name: 'I\'m a checkbox' }]" label="Checkbox" inline />
      </div>
    </div>

    <h3>Form layout and subtitles</h3>

    <section class="form-section">
      <div class="grid grid--form">
        <div class="col">
          <h3 class="form-section-title">Form section with sub-header and info text</h3>
          <div class="form-section-text">
            Voluptatibus cum asperiores vero ipsam maxime labore doloribus error accusamus ut sunt quidem vel
            qui!
          </div>
        </div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col">[COL]</div>
            <div class="col">[COL]</div>
          </div>
        </div>
      </div>
    </section>
    <section class="form-section">
      <div class="grid grid--form">
        <div class="col">
          <h3 class="form-section-title">Form section with multiple input fields</h3>
        </div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col">
              <Input name="id_2011" label="Label 1" />
            </div>
            <div class="col">
              <Input name="id_2012" label="Label 2" />
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="form-section">
      <div class="grid grid--form">
        <div class="col">
          <h3 class="form-section-title">Span columns, single input</h3>
        </div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col col--span-2">
              <Input name="id_2013" type="email" label="Your email" placeholder="Hide label on desktop" />
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="form-section">
      <div class="grid grid--form">
        <div class="col">
          <h3 class="form-section-title">Wrap columns (capped width grid)</h3>
        </div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col">
              <Input name="id_2014" label="Label 1" />
            </div>
            <div class="col">
              <Input name="id_2015" label="Label 2" />
            </div>
            <div class="col col--span-2">
              <Select name="foo" label="Should wrap" :options="options3" multiple with-tags search />
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="form-section">
      <div class="grid grid--form">
        <div class="col">
          <h3 class="form-section-title">Form section with key-values</h3>
          <div class="form-section-text">
            Voluptatibus cum asperiores vero ipsam maxime labore doloribus error accusamus ut sunt quidem vel
            qui!
          </div>
        </div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col">
              <KeyValue label="Example key" value="Example value" />
            </div>
            <div class="col">
              <KeyValue label="Example key" value="Example value" />
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="form-section margin-bottom">
      <div class="grid grid--form">
        <div class="col">
          <h3 class="form-section-title">Single key-values</h3>
          <div class="form-section-text">Lorem ipsum dolor sit amet consectetur adipisicing elit.</div>
        </div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col col--span-2">
              <KeyValue
                label="Key is hidden on desktop"
                :value="[
                  'foo',
                  'lorem dolor sit amet',
                  'bar',
                  'baz',
                  'lorem',
                  'ipsum',
                  'dolor',
                  'sit',
                  'amet',
                ]"
                type="select"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <h2 id="input-upload">Input upload <a href="#input-upload" title="Direct link">#</a></h2>

    <div class="grid">
      <div class="col">
        <InputUpload
          mediaUid="media"
          name="photos"
          label="Photos, envoi immédiat"
          accept="image/*,.pdf"
          textInfo="Images et PDF, 5 Mo maximum par fichier, 6 fichiers au plus"
          multiple
          sortable
          :maxSize="5000000"
          :maxFiles="6"
          :image="{ maxWidth: 1920, maxHeight: 1920, quality: 0.8, format: 'webp' }"
        />
      </div>
      <div class="col">
        <InputUpload
          mediaUid="media"
          name="avatar"
          label="Avatar recadré"
          accept="image/*"
          :crop="{ aspectRatio: 1 }"
          :image="{ maxWidth: 512, maxHeight: 512, format: 'webp' }"
        />
      </div>
    </div>

    <div class="grid">
      <div class="col">
        <InputUpload
          ref="attachments"
          useForm
          v-model="uploadForm"
          mediaUid="media"
          name="attachments"
          label="Pièces jointes, envoi à la soumission"
          mode="deferred"
          multiple
          :maxSize="10000000"
        />
        <Btn :text="$t('actions.send')" action="main" @click="submitUpload" />
      </div>
      <div class="col">
        <InputUpload name="archives" label="Lecture seule" :modelValue="archives" :required="false" multiple readonly />
      </div>
    </div>
  </Section>

  <Section class="section--styleguide">
    <h2 id="markdown-editor">Markdown Editor <a href="#markdown-editor" title="Direct link">#</a></h2>

    <h3>Complete editor (tags, tables, image, code)</h3>

    <MarkdownEditor
      name="markdown"
      label="Markdown"
      v-model="markdownValue"
      :tags="markdownTags"
      @tag-click="(tag) => emitter.emit('alert', { type: 'info', content: `Tag sélectionné : #${tag}` })"
    />

    <div class="grid margin-bottom">
      <div class="col">
        <h3>Without toolbar</h3>
        <MarkdownEditor
          name="markdown_simple"
          label="Markdown without toolbar"
          v-model="markdownSimple"
          :toolbar="false"
        />

        <h3>Disabled (read-only)</h3>
        <MarkdownEditor name="markdown_readonly" label="Read-only" v-model="markdownReadonly" disabled />

        <h3>Placeholder, not required</h3>
        <MarkdownEditor
          name="markdown_empty"
          label="Empty editor"
          v-model="markdownEmpty"
          placeholder="Écrivez votre note ici..."
          :required="false"
        />

        <h3>Info and error texts</h3>
        <MarkdownEditor name="markdown_info" label="Label" v-model="markdownInfo" text-info="This is the text info" />
        <MarkdownEditor
          name="markdown_error"
          label="Label"
          v-model="markdownError"
          text-info="This is the info text"
          text-error="This field is required."
        />
      </div>

      <div class="col">
        <h3>English interface</h3>
        <MarkdownEditor name="markdown_english" label="Locale en" v-model="markdownEnglish" locale="en" />

        <h3>Single click opens links, tags and footnotes</h3>
        <MarkdownEditor
          name="markdown_links"
          label="click-opens-links"
          v-model="markdownLinks"
          click-opens-links
          @tag-click="(tag) => emitter.emit('alert', { type: 'info', content: `Tag sélectionné : #${tag}` })"
        />

        <h3>Custom texts</h3>
        <MarkdownEditor
          name="markdown_messages"
          label="messages"
          v-model="markdownMessages"
          :messages="{ toolbar: { bold: 'Mettre en évidence', italic: 'Nuancer' }, placeholder: 'Votre texte...' }"
        />
      </div>

      <div class="col">
        <h3>Source mode controlled by the parent</h3>
        <MarkdownEditor
          name="markdown_source"
          label="v-model:source"
          v-model="markdownSourceValue"
          v-model:source="markdownSource"
        />
        <Btn :text="markdownSource ? 'Show rendering' : 'Show Markdown'" @click="markdownSource = !markdownSource" />

        <h3>Deferred image upload</h3>
        <MarkdownEditor
          ref="markdownDeferredEditor"
          name="markdown_deferred"
          label="deferUpload"
          v-model="markdownDeferred"
          defer-upload
          text-info="Insert an image, then click the button"
        />
        <Btn text="Upload images" action="main" @click="uploadDeferredImages" />

        <h3>Display outside the editor</h3>
        <div class="etch-content" v-html="markdownRendered" />
      </div>
    </div>
  </Section>
</template>

<style lang="scss" scoped></style>
