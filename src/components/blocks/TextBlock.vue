<template>
  <section class="text-block">
    <p
      :style="{
        fontSize: content.fontSize + 'px',
        color: content.color,
      }"
    >
      {{ content.text }}
    </p>
  </section>
</template>

<script setup lang="ts">
// Vi definerer nøyaktig hva denne blokka trenger av data
defineProps<{
  content: {
    text: string
    fontSize: number
    color: string
  }
}>()
</script>

<style scoped>
.text-block {
  padding: 20px 40px;
  max-width: 900px;
  margin: 0 auto;
  line-height: 1.6;
  /* Denne sørger for at lange ord ikke ødelegger designet */
  word-wrap: break-word;
}

p {
  margin: 0;
  white-space: pre-wrap; /* Bevarer linjeskift hvis brukeren taster Enter */
  transition: all 0.2s ease; /* Gjør farge/str-bytte glattere */
}
</style>
