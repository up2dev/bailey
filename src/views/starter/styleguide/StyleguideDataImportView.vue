<script setup>
import DataImport from "@/components/form/DataImport.vue"
import BlockCode from "@/components/base/BlockCode.vue"
import { fieldsFromSchema } from "@/helpers/import.helper.js"
import { inject, ref } from "vue"

const { emitter, yup } = inject("helpers")

const target = ref()
const targets = [
  { key: "user", label: "Utilisateurs" },
  { key: "product", label: "Produits" },
]

const schemas = {
  user: yup.object({
    name: yup.string().required().label("Nom"),
    surname: yup.string().required().label("Prénom"),
    email: yup.string().email().required().label("E-mail"),
    is_active: yup.boolean().nullable().label("Actif"),
  }),
  product: yup.object({
    reference: yup.string().min(3).required().label("Référence"),
    price: yup.number().positive().required().label("Prix"),
    category: yup.string().oneOf(["Outils", "Pièces"]).nullable().label("Catégorie"),
    available_at: yup.date().nullable().label("Disponible le"),
  }),
}

// Appelée une fois la table choisie
const loadFields = (table) => fieldsFromSchema(schemas[table])

// Envoi simulé : une adresse contenant « refus » est refusée
async function submit(rows, { signal }) {
  await new Promise((resolve) => setTimeout(resolve, 300))
  signal.throwIfAborted()
  return rows.flatMap(({ email }, index) => (email?.includes("refus") ? [{ index, message: "E-mail déjà utilisé" }] : []))
}

function onDone({ imported, rejected, ignored }) {
  const isComplete = !rejected.length && !ignored.length
  emitter.emit("alert", { type: isComplete ? "success" : "warning", content: `Lignes importées : ${imported}` })
}
</script>

<template>
  <Section class="section--styleguide">
    <h2 id="data-import">Data import <a href="#data-import" title="Direct link">#</a></h2>
  </Section>

  <Section>
    <DataImport v-model:target="target" :targets="targets" :fields="loadFields" :submit="submit" @done="onDone" />
  </Section>

  <Section class="section--styleguide">
    <h2 id="data-import-code">Code <a href="#data-import-code" title="Direct link">#</a></h2>

    <BlockCode
      language="js"
      code='const targets = [{ key: "user", label: "Utilisateurs" }]

// Champs déduits du schéma yup du formulaire...
const schema = yup.object({
  name: yup.string().required().label("Nom"),
  email: yup.string().email().required().label("E-mail"),
})
const loadFields = () => fieldsFromSchema(schema)

// ... ou demandés à l&apos;API, une fois la table choisie
const loadFields = async (target, { signal }) => (await fetch.get(`${target}/fields`, null, false, signal)).data

// Envoie un lot et renvoie les lignes refusées : [{ index, message }]. signal : coupe la requête si on annule
const submit = async (rows, { signal, target }) =>
  (await fetch.post(`${target}/import`, { rows }, null, signal)).data

<DataImport :targets="targets" :fields="loadFields" :submit="submit" @done="onDone" />'
    />
  </Section>
</template>
