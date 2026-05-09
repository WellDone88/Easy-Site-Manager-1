<script setup lang="ts">
// Vi definerer at denne komponenten forventer å få en URL i content-objektet
defineProps<{
  content: {
    url: string
  }
}>()
</script>

<template>
  <section class="image-block">
    <div class="image-container">
      <img :src="content.url" alt="Bildeinnhold" />
    </div>
  </section>
</template>

<style scoped>
.image-block {
  padding: 40px 20px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.image-container {
  max-width: 800px; /* Hindrer bildet i å bli for enormt på store skjermer */
  width: 100%;
  display: flex;
  justify-content: center;
}

img {
  max-width: 100%;
  height: auto;
  border-radius: 12px; /* Gir de fine, moderne runde hjørnene */
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1); /* Legger til en myk dybde */
  display: block;
}
</style>
