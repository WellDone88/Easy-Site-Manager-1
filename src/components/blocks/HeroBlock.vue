<template>
  <section class="hero-block">
    <h1
      :style="{
        fontSize: content.fontSize + 'px',
        color: content.color,
      }"
    >
      {{ content.title }}
    </h1>
  </section>
</template>

<script setup lang="ts">
// Vi definerer props slik at den forventer fontSize og color fra Store
defineProps<{
  content: {
    title: string
    fontSize: number
    color: string
  }
}>()
</script>

<style scoped>
.hero-block {
  padding: 80px 20px;
  text-align: center;
  width: 100%;
}

h1 {
  margin: 0;
  line-height: 1.2;
  /* Vi fjerner faste størrelser herfra slik at :style vinner */
  transition: all 0.1s ease-out;
}
</style>
