import yupHelper from './yup.helper.js'
import { fetchHelper } from './fetch.helper.js'
import { toolsHelper } from './tools.helper.js'
import { formHelper } from './form.helper.js'
import { listHelper } from './list.helper.js'
import { simpleSearch, fuzzySearch } from './levenstein.helper.js'
import { structureHelper } from './structure.helper.js'

export default {
  install: (app, options) => {

    const t = app.config.globalProperties.$t

    // MITT
    const helpersObj = {
      'yup': yupHelper,
      'fetch': fetchHelper(options.router, options.emitter, t),
      'useForm': formHelper,
      'useList': listHelper,
      'tools': toolsHelper(options.router, t),
      'emitter': options.emitter,
      'simpleSearch': simpleSearch,
      'fuzzySearch': fuzzySearch,
      'useStructureHelper': structureHelper
    }

    app.provide('helpers', helpersObj)
  }
}
