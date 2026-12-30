<script setup>
// Contenu de la page. Les vues remplissent l'en-tête et le pied avec <teleport to="#teleport-content-…">.
defineProps({
  hasHeader: { type: Boolean, default: true },
  hasFooter: { type: Boolean, default: true },
})
</script>

<template>
  <main class="page-body">
    <div class="page-content">
      <Container class="page-content-container">
        <div v-if="hasHeader" class="page-content-header">
          <div class="page-content-header-top">
            <div id="teleport-content-header-top-left" class="page-content-header-top-left"></div>
            <div id="teleport-content-header-top-right" class="page-content-header-top-right"></div>
          </div>
          <div class="page-content-header-middle">
            <div id="teleport-content-header-middle-left" class="page-content-header-middle-left">
              <div class="page-content-header-title-zone">
                <div id="teleport-content-header-back-button" class="page-content-header-back-button"></div>
                <h1 class="page-content-header-title">
                  <span id="teleport-content-header-title-mode" class="page-content-header-title-mode"></span>
                  <span id="teleport-content-header-title-text" class="page-content-header-title-text"></span>
                </h1>
              </div>
            </div>
            <div id="teleport-content-header-middle-right" class="page-content-header-middle-right">
              <div id="teleport-content-header-actions" class="page-content-header-actions"></div>
            </div>
          </div>
          <div class="page-content-header-bottom">
            <div id="teleport-content-header-bottom-left" class="page-content-header-bottom-left"></div>
            <div id="teleport-content-header-bottom-right" class="page-content-header-bottom-right"></div>
          </div>
        </div>

        <div class="page-content-body">
          <slot />
        </div>

        <div v-if="hasFooter" class="page-content-footer">
          <div id="teleport-content-footer-left" class="page-content-footer-left"></div>
          <div id="teleport-content-footer-right" class="page-content-footer-right">
            <div id="teleport-content-footer-actions" class="page-content-footer-actions"></div>
          </div>
        </div>
      </Container>
    </div>
  </main>
</template>
