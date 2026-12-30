<script setup>
import { ref, inject, onMounted } from 'vue';

const props = defineProps({
  file: {
    type: Object,
    default: null,
    required: false
  },
  height: {
    type: Number,
    default: null
  },
  width: {
    type: Number,
    default: null
  },
  mode: {
    type: String,
    default: 'resizeCrop'
  },
  hasName: {
    type: Boolean,
    default: true
  }
});

const useFileHelper = inject('fileHelper');
const fileHelper = useFileHelper();

// Example usage:
const isLoading = ref(true)
const imgageSrc = ref(null)
let blob = null

onMounted( async () => {
  if(props.file) {
    if (props.file?.token) {
      blob = await fileHelper.getFileFromApi(props.file, props.width, props.height, props.mode)
    } else {
      blob = props.file.file
    }
    if(blob?.type && blob.type.includes('image')) {
      imgageSrc.value = await fileHelper.displayFile(blob, props.width, props.height)
    }
  }
  isLoading.value = false
})
</script>

<template>
  <div class="media" >
    <template v-if="imgageSrc">
      <div class="media-img" :style="`background-image: url(${ imgageSrc });`"></div>
      <!-- <img :src="imgageSrc" :alt="props.file.name" :title="props.file.name"  /> -->
    </template>
    <template v-else>
      <SvgIcon name="file" size="lg" />
    </template>
    <Loader :active="isLoading" />
  </div>
</template>

<style lang="scss" scoped>
@use "/src/assets/scss/variables" as *;

.media {
  position: relative;
  border: 2px solid var(--color-always-white);
  border-radius: 2px;
  box-shadow: $shadow-light;
  width: 100%;
  height: 100%;
}

.media-img {
  width: 100%;
  height: 100%;
  background-size: cover;
}
</style>
