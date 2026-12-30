<script setup>
import QrcodeVue from "qrcode.vue"

// QR code d'activation, généré dans le navigateur, avec la clé à saisir à la main.
defineProps({
  otpauthUri: { type: String, required: true },
  secret: { type: String, required: true },
})
</script>

<template>
  <div class="totp-qr-code">
    <QrcodeVue :value="otpauthUri" :size="200" :margin="2" level="M" render-as="svg" />
    <p>
      {{ $t("totp.views.enroll.manualSecret") }}
      <strong>{{ secret }}</strong>
    </p>
  </div>
</template>

<style lang="scss" scoped>
@use "/src/assets/scss/variables" as *;

.totp-qr-code {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $gutter-half;
  margin-bottom: $gutter-half;
  text-align: center;

  strong {
    display: block;
    word-break: break-all;
  }
}
</style>
