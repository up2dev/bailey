<script setup>
const emit = defineEmits(["change"])
const modelValue = defineModel()

function changeState() {
  if (modelValue.value == "all" || modelValue.value == "some") {
    emit('change', 'none')
  }else{
    emit('change', 'all')
  }
}
</script>

<template>
  <div class="tristate" @click="changeState">
    <div class="tristate-inner" :class="{
      'tristate-inner--all': modelValue === 'all',
      'tristate-inner--some': modelValue === 'some',
      'tristate-inner--none': modelValue === 'none',
    }">
      <SvgIcon name="check" size="xs" v-if="modelValue === 'all'" />
      <SvgIcon name="minus" size="xs" v-if="modelValue === 'some'" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
/* TRISTATE */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/base/tools";

.tristate {
  @include tools.size($input-size-radiobox-xs);
  border: $input-border-width-radiobox solid var(--color-input-radiobox-border);
  border-radius: $border-radius-base;
  transition: all 0.125s;

  .icon {
    position: relative;
    top: - $input-border-width-radiobox;
    left: - $input-border-width-radiobox;
  }
}
</style>
