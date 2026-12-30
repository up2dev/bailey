<script setup>
import Input from "@/components/form/Input.vue"
import Tag from "@/components/base/Tag.vue"
import { ref, computed, watch, inject } from "vue"
import { useI18n } from "vue-i18n"

const { simpleSearch, fuzzySearch, fetch } = inject("helpers")
const { t } = useI18n()

const emit = defineEmits(["change"])

const modelValue = defineModel()

const props = defineProps({
  name: {
    type: String,
    required: true,
  },
  id: {
    type: String,
    default: undefined,
  },
  label: {
    type: String,
  },
  placeholder: {
    type: String,
  },
  placeholderSearch: {
    type: String,
    default: "select.placeholderSearch",
  },
  textSelected: {
    type: String,
    default: "select.textSelected",
  },
  textMultipleChoices: {
    type: String,
    default: "select.textMultipleChoices",
  },
  required: {
    type: Boolean,
    default: true,
  },
  options: {
    type: Array,
    required: true,
  },
  optionsLabel: {
    type: Array,
    default: () => ["name"],
  },
  valueField: {
    type: String,
    default: "id",
  },
  disabledField: {
    type: String,
    default: null,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  textInfo: {
    type: String,
  },
  textError: {
    type: String,
    default: null,
  },
  multiple: {
    type: Boolean,
    default: false,
  },
  search: {
    type: Boolean,
    default: false,
  },
  // Complète les valeurs par défaut : { type: "simple", caseSensitive: false, searchIn: ["name"] }
  searchOptions: {
    type: Object,
    default: () => ({}),
  },
  searchEndpoint: {},
  withIcons: {
    type: Boolean,
    default: true,
  },
  withTags: {
    type: Boolean,
    default: false,
  },
  inline: {
    type: Boolean,
    default: false,
  },
  useForm: {
    type: Boolean,
    default: false,
  },
  exitObject: {
    type: Boolean,
    default: false,
  },
  // "sm" : hauteur des petits boutons
  size: {
    type: String,
    default: null,
  },
})

const id = props.id ? props.id : props.name
const selectedItems = ref([])
const isDropdownOpen = ref(false)
let searchQuery = ref("")
let currentIndex = ref(0)
const uniqueID = Math.floor(Math.random() * 1000000)
const searchTimer = ref(null)
const filteredOptions = ref(props.options)

const searchConfig = computed(() => ({
  type: "simple",
  caseSensitive: false,
  searchIn: ["name"],
  ...props.searchOptions,
}))

const selectValueText = computed(() => {
  if (!props.multiple) {
    return props.optionsLabel.map((label) => selectedItems.value[0]?.[label]).join(" ")
  } else {
    return t(`${props.textSelected}`, selectedItems.value.length)
  }
})

const hasError = computed(() => {
  if (props.useForm && modelValue.value.errors[id]) {
    return true
  } else if (!props.useForm && props.textError) {
    return true
  } else {
    return false
  }
})

if (props.useForm) {
  if (modelValue.value.values[id]) {
    if (Array.isArray(modelValue.value.values[id])) {
      selectedItems.value = modelValue.value.values[id]
    } else {
      selectedItems.value = [modelValue.value.values[id]]
    }
  }
} else {
  if (modelValue.value) {
    if (Array.isArray(modelValue.value)) {
      selectedItems.value = modelValue.value
    } else {
      selectedItems.value = [modelValue.value]
    }
  }
}

watch(
  selectedItems,
  (items) => {
    let locamItems = items
    if (!props.multiple && props.exitObject) {
      locamItems = items[0] ?? null
    }

    if (props.useForm) {
      if (Array.isArray(locamItems)) {
        modelValue.value.values[id] = locamItems.length > 0 ? locamItems : null
      } else {
        modelValue.value.values[id] = locamItems
      }
    } else {
      modelValue.value = locamItems
    }
    emit("change", locamItems)
  },
  { deep: true }
)

watch(
  modelValue,
  (newValue) => {
    if (props.useForm && !newValue.values[id]) {
      selectedItems.value = []
    }
  },
  { deep: true }
)

watch(searchQuery, runSearch)

watch(
  () => props.options,
  (newOptions) => {
    filteredOptions.value = newOptions
  },
  { deep: true, immediate: true }
)

const toggleItem = (option) => {
  // Aucun résultat à sélectionner
  if (!option) return

  // Bloquer si l'option est désactivée
  if (props.disabledField && option[props.disabledField]) return

  const index = getOptionIndexInSelectedItems(option)
  if (index === -1) {
    // The item is not selected
    if (!props.multiple) {
      // First clear the array on 'single' <Select>
      selectedItems.value.length = 0
      // Close the dropdown
      isDropdownOpen.value = false
    }
    // Add the item to the array
    selectedItems.value.push(option)
  } else {
    // The item is already selected
    if (props.multiple) {
      // Only remove the item from the array with 'multiple' <Select>
      selectedItems.value.splice(index, 1)
    } else {
      // Do nothing (= keep the item in the array) and just close the dropdown with 'single' <Select>
      isDropdownOpen.value = false
    }
  }
}

const getOptionIndexInSelectedItems = (option) => {
  const index = selectedItems.value.findIndex((item) => {
    return item[props.valueField] === option[props.valueField]
  })
  return index
}

const toggleDropdown = () => {
  if (!props.disabled) {
    if (isDropdownOpen.value) {
      closeDropdown()
    } else {
      window.setTimeout(() => {
        openDropdown()
      }, 50)
    }
  }
}

const openDropdown = () => {
  if (isDropdownOpen.value === false && !props.disabled) {
    isDropdownOpen.value = true
  }

  if (props.search) {
    window.setTimeout(() => {
      const $input = document.querySelector(
        `.dropdown--${uniqueID} .select-search-input-block input[type="search"]`
      )
      if ($input) {
        $input.focus()
      }
    }, 100)
  }
}

const closeDropdown = () => {
  if (isDropdownOpen.value === true && !props.disabled) {
    isDropdownOpen.value = false
  }
}

const selectNextOption = () => {
  currentIndex.value++
  if (currentIndex.value >= filteredOptions.value.length) {
    currentIndex.value = 0
  }
  scrollToElement(
    `.dropdown--${uniqueID} [data-index="${currentIndex.value}"]`,
    `.dropdown--${uniqueID} .select-options`
  )
}

const selectPreviousOption = () => {
  currentIndex.value--
  if (currentIndex.value < 0) {
    currentIndex.value = filteredOptions.value.length - 1
  }
  scrollToElement(
    `.dropdown--${uniqueID} [data-index="${currentIndex.value}"]`,
    `.dropdown--${uniqueID} .select-options`
  )
}

const onSelectKey = () => {
  if (!isDropdownOpen.value) {
    openDropdown()
  } else {
    toggleItem(filteredOptions.value[currentIndex.value])
  }
}

const scrollToElement = (selectorElement, selectorContainer, axis = "vertical") => {
  const $element = document.querySelector(selectorElement)
  let $container = undefined

  if (selectorContainer) {
    $container = document.querySelector(selectorContainer)
  } else {
    $container = $element.parent()
  }

  if ($container && $element) {
    if (axis === "vertical") {
      $container.scrollTo({
        top: $element.offsetTop - ($container.offsetHeight - $element.offsetHeight) / 2,
        left: 0,
        behavior: "smooth",
      })
    } else {
      $container.scrollTo({
        top: 0,
        left: $element.offsetLeft - ($container.offsetWidth - $element.offsetWidth) / 2,
        behavior: "smooth",
      })
    }
  }
}

function runSearch() {
  if (searchTimer.value) {
    clearTimeout(searchTimer.value)
    searchTimer.value = null
  }

  searchTimer.value = setTimeout(async () => {
    if (props.search) {
      let query = searchQuery.value
      if (query.length >= 2) {
        if (searchConfig.value.type === "simple") {
          filteredOptions.value = simpleSearch(
            query,
            props.options,
            searchConfig.value.caseSensitive,
            searchConfig.value.searchIn
          )
        } else if (searchConfig.value.type === "fuzzy") {
          const filteredAndSorted = fuzzySearch(
            query,
            props.options,
            searchConfig.value.caseSensitive,
            searchConfig.value.searchIn
          )
          filteredOptions.value = filteredAndSorted
        } else if (searchConfig.value.type === "api") {
          const searchQueryArray = []
          searchConfig.value.searchIn.forEach((extraItem) => {
            searchQueryArray.push(`${extraItem}:ilk(%${query}%)`)
          })

          const searchResponse = await fetch.get(props.searchEndpoint, {
            limit: 20,
            filters: searchQueryArray.join("|u|"),
          })
          filteredOptions.value = searchResponse.data
        }
      } else {
        filteredOptions.value = props.options
      }
      currentIndex.value = 0
    }
  }, 300)
}
</script>

<template>
  <div class="input-block" :class="{
    'input-block--required': required,
    'input-block--disabled': disabled,
    'input-block--error': hasError,
    'input-block--inline': inline,
  }">
    <label :id="`select-label-${uniqueID}`" v-if="label !== undefined && label !== ''">
      {{ label }}
    </label>

    <div class="input">
      <div class="select"
        :class="{
          'select--multiple': multiple,
          'select--is-open': isDropdownOpen,
          [`select--${size}`]: size,
        }"
        :tabindex="disabled ? -1 : 0"
        role="combobox"
        aria-haspopup="listbox"
        :aria-expanded="isDropdownOpen"
        :aria-controls="`select-options-${uniqueID}`"
        :aria-activedescendant="isDropdownOpen ? `select-option-${uniqueID}-${currentIndex}` : null"
        :aria-labelledby="label ? `select-label-${uniqueID}` : null"
        :aria-label="label ? null : placeholder || $t('select.placeholder')"
        :aria-disabled="disabled"
        :aria-invalid="hasError"
        @keydown.space.stop.prevent.self="onSelectKey()"
        @keydown.enter.stop.prevent.self="onSelectKey()"
        @keydown.tab.stop.self="isDropdownOpen && closeDropdown()"
        @keydown.esc.stop.prevent.self="closeDropdown()"
        @keydown.up.prevent.self="selectPreviousOption()"
        @keydown.down.prevent.self="selectNextOption()"
        @click="toggleDropdown()"
      >
        <VDropdown class="select-v-dropdown" :popper-class="`dropdown--${uniqueID}`" placement="bottom-start" autoSize
          prevent-overflow theme="select" :disabled="disabled" :triggers="[]" :shown="isDropdownOpen" :autoHide="false"
          :container="'body'">
          <div class="select-main">
            <!-- Value -->
            <div class="select-value" v-if="selectedItems.length && !withTags">
              <slot :name="`slot-select-value`" :item="selectedItems">
                {{ selectValueText }}
              </slot>
            </div>
            <!-- Placeholder -->
            <div class="select-value select-value--placeholder" v-if="!selectedItems.length">
              <template v-if="props.placeholder">
                {{ props.placeholder }}
              </template>
              <template v-else>
                {{ $t(`${props.multiple ? 'select.placeholderMultiple' : 'select.placeholder'}`) }}
              </template>
            </div>

            <!-- Tags -->
            <div class="select-tags tags" v-if="withTags && multiple && selectedItems.length > 0">
              <template v-for="selectedItem in selectedItems" :key="selectedItem[valueField]">
                <Tag
                  :text="selectedItem.name"
                  button
                  icon="close"
                  icon-after
                  @click.stop="toggleItem(selectedItem)"
                />
              </template>
              <Tag v-if="selectedItems.length > 1"
                class="tags-remove-all"
                text="Tout supprimer"
                button
                icon="close"
                icon-after
                @click.stop="selectedItems = []"
              />
            </div>

            <!-- Caret -->
            <SvgIcon class="select-caret" name="caret-down" size="xs" />
          </div>

          <!-- Dropdown -->
          <template #popper>
            <div class="select-dropdown-container" v-click-outside="closeDropdown">

              <!-- Search -->
              <div class="select-search" v-if="props.search">
                <Input class="select-search-input-block" v-model="searchQuery" name="search" type="search"
                  :placeholder="$t('select.placeholderSearch')" @keydown.up.prevent="selectPreviousOption()"
                  @keydown.down.prevent="selectNextOption()" @keydown.enter.prevent="onSelectKey()"
                  @keydown.esc.prevent="closeDropdown()" @keydown.tab.stop="isDropdownOpen && closeDropdown()"
                  tabindex="0" />
                <SvgIcon class="select-search-icon" name="search" size="xs" v-if="!searchQuery" />
              </div>

              <!-- Options -->
              <div class="select-options" role="listbox" :id="`select-options-${uniqueID}`" :aria-multiselectable="multiple">
                <div class="select-options-transition">
                  <template v-for="(option, index) in filteredOptions" :key="index">
                    <!-- Option -->
                    <div class="select-option"
                      :class="{
                        'select-option--active': getOptionIndexInSelectedItems(option) !== -1,
                        'select-option--selected': index === currentIndex,
                        'select-option--disabled': props.disabledField && option[props.disabledField],
                      }"
                      @mouseenter="currentIndex = index"
                      @click.stop="toggleItem(option)"
                      :data-index="index"
                      role="option"
                      :id="`select-option-${uniqueID}-${index}`"
                      :aria-selected="getOptionIndexInSelectedItems(option) !== -1"
                    >
                      <!-- Icon -->
                      <SvgIcon class="option-icon" v-if="multiple && withIcons" :name="getOptionIndexInSelectedItems(option) !== -1
                        ? 'checkbox-checked'
                        : 'checkbox-unchecked'
                        " size="xs"
                      />
                      <!-- Text -->
                      <slot :name="`slot-option`" :item="option">
                        <span class="option-text">
                          {{ optionsLabel.map((label) => option[label]).join(" ") }}
                        </span>
                      </slot>
                    </div>
                  </template>
                </div>

                <!-- No options message -->
                <div class="select-no-options"
                  v-if="searchQuery.length >= 2 && filteredOptions && filteredOptions.length === 0">
                  <SvgIcon class="select-no-options-icon" name="info" size="xs" />
                  <div class="select-no-options-message">{{ $t("select.noResults") }}</div>
                </div>
              </div>
            </div>
          </template>
        </VDropdown>
      </div>
    </div>

    <!-- Info text -->
    <div class="input-text input-text--info" v-if="props.textInfo && !hasError">
      {{ props.textInfo }}
    </div>
    <div class="input-text input-text--info" v-if="!props.textInfo && !hasError && props.multiple">
      <template v-if="selectedItems.length && props.withTags">
        {{ selectValueText }}
      </template>
      <template v-else>
        {{ $t("select.textMultipleChoices") }}
      </template>
    </div>

    <!-- Error text -->
    <div class="input-text input-text--error" v-if="props.useForm && hasError">
      {{ modelValue.errors[id] }}
    </div>
    <div class="input-text input-text--error" v-else-if="!props.useForm && hasError">
      {{ props.textError }}
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/base/tools";
@use "/src/assets/scss/lib/components/forms";

.input {
  width: 100%;
}

.select {
  width: 100%;
  border-radius: $input-border-radius;
  outline-color: var(--color-input-focus);
}

.select-v-dropdown {
  display: block;
}

.select-main {
  display: flex;
  align-items: center;

  &:has(.tags) {
    height: auto;
  }
}

.select--sm .select-main {
  height: $btn-sm-height;
  padding: $btn-sm-v-padding;
  gap: $gutter-eighth;
  font-size: $font-size-small;
}

.select-value {
  flex-grow: 1;
  user-select: none;

  &.select-value--placeholder {
    @include forms.placeholder-styles();
  }
}

.select-caret {
  flex-shrink: 0;
  color: var(--color-input-border);
  transition: all 0.25s;

  .select:hover & {
    color: var(--color-input-border-focus);
  }

  .select--is-open & {
    transform: rotateZ(0.5turn);
  }
}

.select-tags {
  flex-grow: 1;

  // // Compact mode, for inlined inputs
  // // Select with selected tags keeps same height than empty
  // margin: -0.9rem; // Magic value
}

.select-dropdown-container {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.select-options {
  overflow-y: auto;
  overflow-x: hidden;
}

.select-option {
  display: flex;
  align-items: center;
  gap: $gutter-quarter;
  padding: $gutter-quarter $gutter-half;
  user-select: none;
  transition: all 0.125s;

  &.select-option--selected {
    background-color: var(--color-select-option-selected-bg);
  }

  &.select-option--active {
    color: var(--color-input-accent);
    font-weight: $font-weight-fatter;
  }

  &.select-option--disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
}

.option-icon {
  flex-shrink: 0;
}

.option-text {
  flex-grow: 1;
}

.select-search {
  flex-shrink: 0;
  position: relative;
  padding: $gutter-eighth;

  :deep(.input-block) {
    margin-bottom: 0 !important;
  }

  :deep(input[type="text"]) {
    padding-right: $gutter;
  }
}

.select-search-icon {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  right: $gutter-half;
  z-index: +1;
  color: var(--color-input-border);
}

.select-no-options {
  display: flex;
  align-items: center;
  gap: $gutter-quarter;
  padding: $gutter-half;
  color: var(--color-error-dark);
}

.select-no-options-icon {
  flex-shrink: 0;
}

.select-no-options-message {
  flex-grow: 1;
  font-style: italic;
}

// TODO Nico: remove this and use a new "special" Tag variant
.tags-remove-all.tag--btn {
  color: var(--color-gray-dark);
  background-color: var(--color-gray-lighter);
  border: 1px solid var(--color-outline-light);

  &:not(:disabled) {
    @include tools.hocus() {
      color: var(--color-gray-darker);
      background-color: var(--color-gray-lighty);
      border-color: var(--color-gray-lighty);
    }
  }
}
</style>
