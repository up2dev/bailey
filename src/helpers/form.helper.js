import { reactive, inject } from 'vue'
import { useI18n } from 'vue-i18n'


export function formHelper(schema, overrideOptions) {

  const { t } = useI18n()
  const { emitter,tools } = inject('helpers')
  const values = reactive({})
  const errors = reactive({})
  const options = {
    ... {
      formatDataForApi: true,
      resetValuesAfterSubmit: false,
    },
    ...overrideOptions
  }

  const validate = async function () {
    try {
      this.resetErrors()
      await schema.validate(values, { abortEarly: false })

      let newValues = tools.cloneObject(values)
      if (options.formatDataForApi) {
        newValues = this.formatDataForApi(newValues)
      }

      if (options.resetValuesAfterSubmit) {
        this.resetValues()
      }

      return newValues
    } catch (err) {
      err.inner?.forEach((error) => {
        errors[error.path] = error.message
      })

      const count = Object.values(errors).flat().length
      emitter.emit('alert', { type: 'error', content: count > 0 ? t('form.errors.nb', count) : err })

      // L'alerte est déjà émise : l'appelant peut se contenter d'un .catch(() => {})
      throw err
    }
  }

  const populate = function (initValues) {
    if (schema) {
      Object.entries(schema.fields).forEach(([key]) => {
        if (options.formatDataForApi) {

          // false et 0 sont des valeurs valides
          if (initValues[key] !== null && initValues[key] !== undefined) {
            values[key] = initValues[key]
          }

          const parts = key.split('_');
          if (parts.length > 1) {
            if (parts[1] === 'id') {
              values[key] = initValues[parts[0]]
            }
          }
        } else {
          values[key] = initValues[key]
        }
      })
    }
    return values
  }

  const resetErrors = function () {
    Object.keys(errors).forEach(key => delete errors[key]);
  }

  const resetValues = function () {
    Object.keys(values).forEach(key => delete values[key]);
  }

  const setFieldError = function (field, error) {
    errors[field] = error
  }

  const setFieldValue = function (field, value) {
    values[field] = value
    return values
  }


  const handleApiError = function (apiResponse, message = '') {
    if (apiResponse?.isNetworkError) return // Alerte déjà émise par fetch.helper

    const fields = apiResponse?.data?.fields
    const error = apiResponse?.data?.error

    let errorMessage = t("global.message.errorOccured")
    if (error !== undefined && error !== '') {
      errorMessage = error
    }
    if (message) {
      errorMessage = message
    }

    if (fields) {
      Object.entries(fields).forEach(([key]) => {
        setFieldError(key, fields[key].toString())
      })
    }

    emitter.emit('alert', {
      type: 'error',
      content: errorMessage
    })
  }

  const formatDataForApi = function (newValues) {
    for (const key in newValues) {
      const parts = key.split('_');
      if (parts.length > 0) {
        // Champ relation (ex. company_id) : l'objet du Select est réduit à son id, une valeur vide reste telle quelle.
        if (parts[1] === 'id' && newValues[key] !== null && typeof newValues[key] === 'object') {
          newValues[key] = newValues[key].id
        }
      }
      if(schema.fields[key]?.type == 'array' && schema.fields[key]?.innerType?.type == 'object'){
        newValues[key] = (newValues[key] ?? []).map((item)=>{
          let newObj = {}
          for (const fieldkey in schema.fields[key].innerType.fields) {
            newObj[fieldkey] = item[fieldkey]
          }
          return newObj
         })
      }
    }
    return newValues
  }

  return { values, errors, validate, populate, setFieldError, handleApiError, resetValues, resetErrors, setFieldValue, formatDataForApi }
}
