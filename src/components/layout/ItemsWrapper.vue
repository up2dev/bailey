<script setup>
import { computed, useSlots, onMounted, ref, watch } from "vue";
import Btn from "@/components/base/Btn.vue";

const slots = useSlots();
const all = computed(() => slots.default?.() || []);
const maxDisplayedTags = ref(all.value.length);
const firstTwo = ref([]);
const rest = ref([]);
const wrapperRef = ref(null);

const mounted = ref(false); // Necessary for the dropdown to work properly

const updateTags = () => {
  firstTwo.value = all.value.slice(0, maxDisplayedTags.value);
  rest.value = all.value.slice(maxDisplayedTags.value);
};
updateTags();

watch(
  [maxDisplayedTags],
  () => {
    updateTags();
  },
  { immediate: true }
);

const calculateMaxDisplayedTags = () => {
  let wrapperMaxWidth = 0;
  wrapperMaxWidth = wrapperRef.value ? wrapperRef.value.offsetWidth : 0;

  let totalWidth = 0;
  const moreButtonWidth = 24;

  for (let i = 0; i < all.value.length; i++) {
    const tag = wrapperRef.value.querySelector(`.content > :nth-child(${i + 1})`);
    if (tag) {
      totalWidth += tag.offsetWidth + 8 + 12; // 8px gap + 12px for the padding of the tag
      if (totalWidth + moreButtonWidth > wrapperMaxWidth) {
        maxDisplayedTags.value = i - 1;
        break;
      }
    }
  }
  mounted.value = true;
};
onMounted(() => {
  calculateMaxDisplayedTags();
  window.addEventListener("resize", calculateMaxDisplayedTags);
});
</script>

<template>
  <div class="items-wrapper" ref="wrapperRef">
    <div class="content">
      <component v-for="(vnode, i) in firstTwo" :key="i" :is="vnode" />

      <div class="excedent">
        <VDropdown theme="tags" placement="right" v-if="mounted && rest.length">
          <Btn class="btn-toggle-dropdown" action="custom-1" v-if="rest.length">+{{ rest.length }}</Btn>
          <template #popper>
            <div class="items-wrapper__dropdown-content">
              <component v-for="(vnode, i) in rest" :key="i" :is="vnode" />
            </div>
          </template>
        </VDropdown>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/base/tools";

.items-wrapper {
  padding: ($gutter-eighth * 3) $gutter-half;
  max-width: 100%;

  .content {
    display: flex;
    gap: $gutter-quarter;
  }
}

.btn-toggle-dropdown {
  min-height: 0 !important;
}

.items-wrapper__dropdown-content {
  display: flex;
  flex-wrap: wrap;
  gap: $gutter-quarter;
}
</style>
