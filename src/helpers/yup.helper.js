import * as yup from 'yup'
import i18n from '../i18n'

const { locale } = i18n.global

switch (locale.value) {
  default:
  case 'en':
    yup.setLocale({
      mixed: {
        required: 'This field is required.',
        notType: 'This field is invalid.',
        notNull: 'This field is required.'
      },
      string: {
        email: 'This field must be a valid email.',
        required: 'This field is required.',
        min: 'This field must be at least ${min} characters long.',
      },
      array: {
        min: 'This field must have at least ${min} element(s).',
        required: 'This field is required.',
      },
      date: {
        max: 'This date must be before ${max}.'
      },
      number: {
        default: 'This field must be a number.',
        required: 'This field is required.',
        min: 'This field must be greater or equal than ${min}.',
        max: 'This field must be less or equal than ${max}.',
        lessThan: 'This field must be less than ${less}.',
        moreThan: 'This field must be greater ${more}.',
        positive: 'This field must be a positive number.',
        negative: 'This field must be a negative number.',
        integer: 'This field must be an integer.',
      },
    })
    break
  case 'fr':
    yup.setLocale({
      mixed: {
        required: 'Le champ est obligatoire.',
        notType: 'Le champ est invalide.',
        notNull: 'Le champ est obligatoire.'
      },
      string: {
        email: 'Le champ doit être un email valide.',
        required: 'Le champ est obligatoire.',
        min: 'Le champ doit être avoir au moins ${min} caractères.',
      },
      array: {
        min: 'Le champ doit avoir au moins ${min} élément.',
        required: 'Le champ est obligatoire.',
      },
      date: {
        max: 'Le champ doit être inférieur à ${max}.'
      },
      number: {
        default: 'Le champ doit etre numérique',
        required: 'Le champ est obligatoire',
        min: 'Le champ doit être supérieure ou égale à ${min}',
        max: 'Le champ doit être inférieur ou égal à ${max}',
        lessThan: 'Le champ doit être inférieure à ${less}',
        moreThan: 'Le champ doit être supérieure à ${more}',
        positive: 'Le champ doit être un nombre positif',
        negative: 'Le champ doit être un nombre négatif',
        integer: 'Le champ doit être un entier',
      }
    })
    break
}

export default yup
