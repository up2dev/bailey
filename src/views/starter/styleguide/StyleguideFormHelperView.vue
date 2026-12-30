<script setup>
import Input from '@/components/form/Input.vue'
import InputUpload from '@/components/form/InputUpload.vue'
import Radio from '@/components/form/Radio.vue'
import Checkbox from '@/components/form/Checkbox.vue'
import Select from '@/components/form/Select.vue'
import KeyValue from '@/components/form/KeyValue.vue'
import BlockCode from '@/components/base/BlockCode.vue'
import { object, string, array, boolean, mixed } from 'yup'
import { inject } from 'vue'

const { useForm } = inject('helpers')

const initialFormValues = {
  'company': 'Stronghold'
}

const schema = object({
  name: string().required(),
  email: string().email().required(),
  company: string().nullable(),
  info: string().nullable(),
  beer: object().nullable(),
  beerType: array().nullable(),
  forceError: string().required(),
  active: boolean().required(),
  files_pdf: mixed(),
  files_images: mixed(),
})

const form = useForm(schema)
form.populate(initialFormValues)
form.setFieldError('forceError', 'Oups, message d\'erreur...')

function handleSubmit() {
  form.validate().then(() => {
    console.log('Form is valide!', form.values)
  }).catch(() => {
    // formulaire invalide : l'alerte est déjà émise par le form helper
  })
}

const radios = [
  { 'id': 1, name: 'Oui' },
  { 'id': 2, name: 'Non' },
]

const beers = [
  { 'id': 1, name: 'Blonde' },
  { 'id': 2, name: 'Ambré' },
  { 'id': 3, name: 'IPA' },
]

const tristate = [
  { 'id': 1, name: 'Parfois' }, // Unchecked ("Jamais")
  { 'id': 2, name: 'Jamais' }, // Checked ("Toujours")
  { 'id': 3, name: 'Toujours' }, // Mixed ("Parfois")
]

const options1 = [
  {
    id: '0',
    name: 'Option 1',
  },
  {
    id: '1',
    name: 'Option 2',
  },
  {
    id: '2',
    name: 'Option 3',
  },
]
const options2 = [
  {
    id: '0',
    name: 'Option 1',
  },
  {
    id: '1',
    name: 'Option 2',
  },
  {
    id: '2',
    name: 'Option 3',
  },
  {
    id: '3',
    name: 'Option 1',
  },
  {
    id: '4',
    name: 'Option 2',
  },
  {
    id: '5',
    name: 'Option 3',
  },
  {
    id: '6',
    name: 'Option 1',
  },
  {
    id: '7',
    name: 'Option 2',
  },
  {
    id: '8',
    name: 'Option 3',
  },
  {
    id: '9',
    name: 'Option 1',
  },
  {
    id: '10',
    name: 'Option 2',
  },
  {
    id: '11',
    name: 'Option 3',
  },
  {
    id: '12',
    name: 'Option 1',
  },
  {
    id: '13',
    name: 'Option 2',
  },
  {
    id: '14',
    name: 'Option 3',
  },
  {
    id: '15',
    name: 'Option 1',
  },
  {
    id: '16',
    name: 'Option 2',
  },
  {
    id: '17',
    name: 'Option 3',
  },
]

const options3 = [
  { id: '0', name: 'Lime', },
  { id: '1', name: 'Green', },
  { id: '2', name: 'Emerald', },
  { id: '3', name: 'Teal', },
  { id: '4', name: 'Cyan', },
  { id: '5', name: 'Cobalt', },
  { id: '6', name: 'Indigo', },
  { id: '7', name: 'Violet', },
  { id: '8', name: 'Pink', },
  { id: '9', name: 'Magenta', },
  { id: '10', name: 'Crimson', },
  { id: '11', name: 'Red', },
  { id: '12', name: 'Orange', },
  { id: '13', name: 'Amber', },
  { id: '14', name: 'Yellow', },
  { id: '15', name: 'Brown', },
  { id: '16', name: 'Olive', },
  { id: '17', name: 'Steel', },
  { id: '18', name: 'Mauve', },
  { id: '19', name: 'Sienna', },
]

const options5 = [
  {
    "name": "Old Man's War",
    "author": {
      "firstName": "John",
      "lastName": "Scalzi"
    }
  },
  {
    "name": "The Lock Artist",
    "author": {
      "firstName": "Steve",
      "lastName": "Hamilton"
    }
  },
  {
    "name": "HTML5",
    "author": {
      "firstName": "Remy",
      "lastName": "Sharp"
    }
  },
  {
    "name": "Right Ho Jeeves",
    "author": {
      "firstName": "P.D",
      "lastName": "Woodhouse"
    }
  },
  {
    "name": "The Code of the Wooster",
    "author": {
      "firstName": "P.D",
      "lastName": "Woodhouse"
    }
  },
  {
    "name": "Thank You Jeeves",
    "author": {
      "firstName": "P.D",
      "lastName": "Woodhouse"
    }
  },
  {
    "name": "The DaVinci Code",
    "author": {
      "firstName": "Dan",
      "lastName": "Brown"
    }
  },
  {
    "name": "Angels & Demons",
    "author": {
      "firstName": "Dan",
      "lastName": "Brown"
    }
  },
  {
    "name": "The Silmarillion",
    "author": {
      "firstName": "J.R.R",
      "lastName": "Tolkien"
    }
  },
  {
    "name": "Syrup",
    "author": {
      "firstName": "Max",
      "lastName": "Barry"
    }
  },
  {
    "name": "The Lost Symbol",
    "author": {
      "firstName": "Dan",
      "lastName": "Brown"
    }
  },
  {
    "name": "The Book of Lies",
    "author": {
      "firstName": "Brad",
      "lastName": "Meltzer"
    }
  },
  {
    "name": "Lamb",
    "author": {
      "firstName": "Christopher",
      "lastName": "Moore"
    }
  },
  {
    "name": "Fool",
    "author": {
      "firstName": "Christopher",
      "lastName": "Moore"
    }
  },
  {
    "name": "Incompetence",
    "author": {
      "firstName": "Rob",
      "lastName": "Grant"
    }
  },
  {
    "name": "Fat",
    "author": {
      "firstName": "Rob",
      "lastName": "Grant"
    }
  },
  {
    "name": "Colony",
    "author": {
      "firstName": "Rob",
      "lastName": "Grant"
    }
  },
  {
    "name": "Backwards, Red Dwarf",
    "author": {
      "firstName": "Rob",
      "lastName": "Grant"
    }
  },
  {
    "name": "The Grand Design",
    "author": {
      "firstName": "Stephen",
      "lastName": "Hawking"
    }
  },
  {
    "name": "The Book of Samson",
    "author": {
      "firstName": "David",
      "lastName": "Maine"
    }
  },
  {
    "name": "The Preservationist",
    "author": {
      "firstName": "David",
      "lastName": "Maine"
    }
  },
  {
    "name": "Fallen",
    "author": {
      "firstName": "David",
      "lastName": "Maine"
    }
  },
  {
    "name": "Monster 1959",
    "author": {
      "firstName": "David",
      "lastName": "Maine"
    }
  }
]

</script>

<template>
  <Section class="section--styleguide">
    <h2>Form Helper</h2>

    <p>Un utilitaire permettant de faciliter la mise en place de formulaires.<br />
      Le helper s'utilise couplé à <a href="https://github.com/jquense/yup">Yup</a> qui s'occupe de la validation des
      formulaires.</p>
    <p><a href="#exemple">Voir l'exemple</a></p>

    <h3>Utilisation</h3>

    <h4>Injecter le helper&nbsp;:</h4>

    <BlockCode language="javascript" code="const { useForm } = inject('helpers')" />

    <h4>Définition du schéma</h4>

    <p><a href="https://github.com/jquense/yup">https://github.com/jquense/yup</a></p>

    <BlockCode language="javascript" :code="`const schema = object({
name: string().required(),
email: string().email().required(),
})`
      " />

    <h4>Initialisation du formulaire</h4>

    <BlockCode language="javascript" code="const form = useForm(schema)" />

    <h4>On rattache les inputs au formulaire</h4>

    <p>Pour une utilisation "automatique", il faut passer la prop <code>useForm</code> et l'object <code>form</code>
      dans le v-model&nbsp;:</p>

    <BlockCode language="html" :code='`<Input id="name" label="Nom" useForm v-model="form" />
<Input id="email" label="Courriel" type="email" useForm v-model="form" />`
      ' />

    <p>Autre exemple d'implémentation (plus verbeux)&nbsp;:</p>

    <BlockCode language="html" :code='`<Input id="nom" label="Nom" v-model="form.values.nom" :textError="form.errors.nom" />
<Input id="email" label="Courriel" type="email" v-model="form.values.email" :textError="form.errors.email" />`
      ' />

    <h4>Méthodes disponible</h4>

    <p>Gestion du submit&nbsp;:</p>

    <BlockCode language="javascript" :code="`function handleSubmit(){
form.validate().then(() => {
  console.log('Form is valide!', form.values)
}).catch(() => {
  // formulaire invalide : l'alerte est déjà émise par le form helper
})
}`
      " />

    <p>Valeurs initiales du formulaire&nbsp;:</p>

    <BlockCode language="javascript" code="form.populate(initialFormValues)" />

    <p>Mettre un champ en erreur&nbsp;:</p>

    <BlockCode language="javascript" code="form.setFieldError('name', 'Oups...')" />
  </Section>

  <Section class="section--styleguide">
    <form @submit.prevent="handleSubmit">
      <h2 id="exemple">Exemple</h2>

      <div class="grid margin-bottom">
        <div class="col">
          <Input name="name" label="Nom" useForm v-model="form" />
          <Input name="email" label="E-mail" type="email" textInfo="exemple@mail.com" useForm v-model="form" />
          <Input name="company" label="Société" useForm v-model="form" />
          <Input name="forceError" label="Je suis en erreur" useForm v-model="form" />
        </div>

        <div class="col">
          <Input name="info" label="Information" type="textarea" placeholder="Lorem lorem" useForm v-model="form" />
          <Radio name="beer" label="Une bière ?" :items="radios" useForm v-model="form" />
          <Checkbox name="beerType" label="Type de bière :" :items="beers" useForm v-model="form" />
          <Radio name="tristate" label="Tristate" :items="tristate" useForm v-model="form" tristate />
        </div>

        <div class="col">
          <InputUpload name="files_pdf" label="Notice PDF" mode="deferred" accept=".pdf" useForm v-model="form" />

          <InputUpload
            name="files_images"
            label="De multiples images"
            mode="deferred"
            accept="image/*"
            multiple
            useForm
            v-model="form"
          />
        </div>

        <div class="col--fullwidth">
          <div class="input-block">
            <Btn type="submit" text="Submit" action="main" />
          </div>
        </div>
      </div>
      <pre><code>{{ form }}</code></pre>
    </form>
  </Section>

  <Section class="section--styleguide">
    <h1>Static form</h1>

    <h2>Form inputs</h2>

    <div class="grid margin-bottom">
      <div class="col">
        <h3>Text input</h3>

        <Input name="id_1" label="Label" />

        <h3>Placeholder as label</h3>

        <Input name="id_2" placeholder="This is a bad practice!" />

        <h3>Required</h3>

        <Input name="id_3" label="Label" required />

        <h3>Disabled</h3>

        <Input name="id_4" label="Label" disabled />

        <h3>Info and error texts</h3>

        <Input name="id_5" label="Label" text-info="This is the text info" />

        <Input name="id_6" label="Label" required text-info="This is the info text" text-error="This field is required."
          error />
      </div>

      <div class="col">
        <h3>Other simple input types</h3>

        <Input type="number" name="id_11" label="Number" />

        <Input type="number" name="id_1199" label="Number (with min, max and step)" :options="{
          'step': 0.1,
          'min': -1,
          'max': 1,
        }" />

        <Input name="id_11990" label="Capped width input (lg)" capped-width="lg" />

        <Input name="id_11991" label="Capped width input (md)" capped-width="md" />

        <Input type="number" name="id_11992" label="Capped width input (sm)" capped-width="sm" />

        <Input type="number" name="id_11993" label="Capped width input (xs)" capped-width="xs" />

        <Input type="password" name="id_12" label="Password" />

        <Input type="email" name="id_13" label="Email" />

        <Input type="tel" name="id_14" label="Telephone" />

        <Input type="search" name="id_15" label="Search" />

        <Input type="url" name="id_16" label="URL" />
      </div>

      <div class="col">
        <h3>Checkbox, radio, toggle and 3-state checkbox</h3>

        <Checkbox name="id_231" :items="[
          { id: 1, name: 'Check me!' },
        ]" label="Checkbox (single)" />

        <Checkbox name="id_23" :items="[
          { name: 'Label 1', id: 1 },
          { name: 'Label 2 very very very very very very very long', id: 2 },
          { name: 'Label 3', id: 3 },
        ]" label="Checkbox (multiple)" />

        <Checkbox name="id_232" :items="[
          { name: 'Foo', id: 1 },
          { name: 'Bar', id: 2 },
          { name: 'Baz baz', id: 3 },
        ]" label="Checkbox (inline)" inputStyle="inline" />

        <Checkbox name="id_321" :items="[
          { id: 1, name: 'Toggle me!' },
        ]" label="Toggle slider checkbox" toggle />

        <Checkbox name="id_3211" :items="[
          { name: 'Label 1', id: 1 },
          { name: 'Label 2 very very very very very very very long', id: 2 },
          { name: 'Label 3', id: 3 },
        ]" label="Toggle slider checkbox (multiple)" toggle />

        <Radio name="id_24" :items="[
          { name: 'Label 1', id: 1 },
          { name: 'Label 2 very very very very very very very long', id: 2 },
          { name: 'Label 3', id: 3 },
        ]" label="Radio" />

        <Radio name="id_241" :items="[
          { name: 'Label 1', id: 1 },
          { name: 'Label 2', id: 2 },
          { name: 'Label 3', id: 3 },
        ]" label="Radio (inline)" inputStyle="inline" />

        <Radio name="id_244" :items="[
          { name: 'Some', id: 1 }, // Unchecked (None)
          { name: 'None', id: 2 }, // Checked (All)
          { name: 'All', id: 3 }, // Mixed (Some)
        ]" label="3-state checkbox" tristate />

        <Radio name="id_245" :items="[
          { name: 'Some', id: 1 }, // Unchecked (None)
          { name: 'None', id: 2 }, // Checked (All)
          { name: 'All', id: 3 }, // Mixed (Some)
        ]" label="3-state checkbox (no labels)" tristate tristateNoLabels />
      </div>

      <div class="col">
        <h3>Other input types</h3>

        <Input type="textarea" name="id_22" label="Textarea" />

        <Input type="date" name="id_17" label="Date" />

        <Input type="time" name="id_18" label="Time" />

        <Input type="color" name="id_19" label="Color" />

        <Input type="range" name="id_20" label="Range" />
      </div>

      <div class="col">
        <h3>Before and after elements</h3>

        <Input name="id_7" label="Label" input-before="Before" />

        <Input name="id_8" label="Label" input-after="mL/s" />

        <Input name="id_9" label="Label" input-before="Price" input-after="€" />

        <h5>Icons as before and after [TODO Nico???]</h5>

        <hr>

        <h3>Fieldset and legend</h3>

        <fieldset>
          <legend>This is a fieldset legend</legend>
          <Input name="id_111" label="Login" />
          <Input name="id_112" type="password" label="Password" />
        </fieldset>
      </div>
    </div>
  </Section>

  <Section class="section--styleguide">
    <h2>Select</h2>

    <div class="grid margin-bottom">
      <div class="col">
        <h3>Basic select</h3>

        <Select name="foo" label="This is a select" :options="options1" />
        <Select name="bar" label="Required select" required :options="options1" />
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
        <Select name="foo" label="Multi-select with custom texts" :options="options3" multiple search
          placeholder="Choose a mouse model" placeholderSearch="Search by mouse name"
          textSelectedSingular="One mouse selected" textSelectedPlural="mice selected"
          textMultipleChoices="Choose as many as you wish" />
        <Select name="foo" label="Without checkbox icons" :options="options3" multiple :with-icons=false />
        <Select name="foo" label="With tags" :options="options3" multiple with-tags />
      </div>

      <div class="col">
        <h3>Searchable select</h3>

        <Select name="foo" label="This is a searchable select" :options="options3" search />
        <Select name="foo" label="Searchable, multiple select" :options="options3" search multiple />
        <Select name="foo" label="Searchable select with no result" :options="[]" search />
        <Select name="foo" label="Levenshtein fuzzy-like search" :options="options5" value-field="name" search :search-options="{
          type: 'fuzzy'
        }" />
      </div>
    </div>
  </Section>

  <Section class="section--styleguide">
    <h2>Form layout</h2>

    <h3>Block form - block inputs</h3>

    <div class="grid margin-bottom">
      <div class="col">
        <Input name="id_100" label="Label" />
      </div>
      <div class="col">
        <Input name="id_101" label="Label" />
      </div>
      <div class="col">
        <Radio name="id_2411" :items="[
          { name: 'Label 1', id: 'value-1' },
          { name: 'Label 2', id: 'value-2' },
        ]" label="Radio (inline)" inputStyle="inline" />
      </div>
      <div class="col">
        <Checkbox name="id_2311" :items="[
          { id: 1, name: 'I\'m a checkbox' },
        ]" label="Checkbox" />
      </div>
    </div>

    <h3>Block form - inline inputs</h3>

    <div class="grid">
      <div class="col">
        <Input name="id_200" label="Label" inline />
      </div>
      <div class="col">
        <Input name="id_201" label="Label" inline />
      </div>
      <div class="col">
        <Radio name="id_2411" :items="[
          { name: 'Label 1', id: 'value-1' },
          { name: 'Label 2', id: 'value-2' },
        ]" label="Radio (inline)" inputStyle="inline" inline />
      </div>
      <div class="col">
        <Checkbox name="id_2312" :items="[
          { id: 1, name: 'I\'m a checkbox' },
        ]" label="Checkbox" inline />
      </div>
    </div>
  </Section>

  <Section class="section--styleguide">
    <h2>Key-values</h2>

    <div class="grid">
      <div class="col">

        <h3>Simple text value</h3>

        <KeyValue label="Example key" value="Example value" />

        <h3>Textarea value</h3>

        <KeyValue label="My key"
          value="Lorem ipsum dolor sit amet, consectetur adipisicing elit. Eum harum commodi hic recusandae iure, labore nisi quaerat saepe totam ab doloribus, corrupti, illum quibusdam modi! Illo tempora quo incidunt provident." />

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
        <KeyValue label="My key" :value="['foo', 'bar', 'baz']" type="select" />

        <h3>Date and time values</h3>
        <KeyValue label="Date value" value="2021-06-21" type="date" />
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
  </Section>
</template>

<style lang="scss" scoped></style>
