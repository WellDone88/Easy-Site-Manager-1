<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import { useSiteStore } from './stores/site'
import { useRoute, useRouter } from 'vue-router'
import draggable from 'vuedraggable'
import HeroBlock from './components/blocks/HeroBlock.vue'
import TextBlock from './components/blocks/TextBlock.vue'
import ImageBlock from './components/blocks/ImageBlock.vue'

const store = useSiteStore()
const route = useRoute()
const router = useRouter()
const selectedBlockId = ref<string | null>(null)

// Finn den aktive siden basert på URL
const activePage = computed(() => {
  const nameFromUrl = route.params.pageName as string
  if (!nameFromUrl) return store.pages[0]
  const found = store.pages.find(
    (p) => p.name.toLowerCase().replace(/\s+/g, '-') === nameFromUrl.toLowerCase(),
  )
  return found || store.pages[0]
})

// Finn blokken som er valgt for redigering i sidebaren
const selectedBlock = computed(() => {
  if (!activePage.value || !selectedBlockId.value) return null
  for (const section of activePage.value.sections) {
    const block = section.blocks.find((b) => b.id === selectedBlockId.value)
    if (block) return block
  }
  return null
})

const goToPage = (name: string) => {
  selectedBlockId.value = null
  router.push(`/${name.toLowerCase().replace(/\s+/g, '-')}`)
}

const createNewPage = async () => {
  const name = prompt('Navn på ny side:')
  if (name) {
    store.addPage(name)
    await nextTick()
    goToPage(name)
  }
}

const addBlockToSection = (section: any, type: 'Hero' | 'Text' | 'Image') => {
  const newBlock = {
    id: String(Math.random()),
    type,
    content:
      type === 'Hero'
        ? { title: 'Ny overskrift', fontSize: 42, color: '#333333' }
        : type === 'Text'
          ? { text: 'Klikk her for å skrive...', fontSize: 18, color: '#555555' }
          : { url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600' },
  }
  section.blocks.push(newBlock)
  selectedBlockId.value = newBlock.id
}

const deleteBlock = (id: string) => {
  if (!activePage.value) return
  activePage.value.sections.forEach((s) => {
    s.blocks = s.blocks.filter((b) => b.id !== id)
  })
  selectedBlockId.value = null
}

const deleteSection = (index: number) => {
  activePage.value?.sections.splice(index, 1)
}

const fonts = [
  { name: 'Modern Sans', value: 'Inter, sans-serif' },
  { name: 'Elegant Serif', value: 'Playfair Display, serif' },
  { name: 'Rounded', value: 'Quicksand, sans-serif' },
  { name: 'Bold Heading', value: 'Montserrat, sans-serif' },
  { name: 'Classic Text', value: 'Lora, serif' },
]
</script>

<template>
  <div
    class="editor-container"
    :style="{
      '--title-font': store.theme.titleFont,
      '--body-font': store.theme.bodyFont,
      '--page-bg': store.theme.backgroundColor,
    }"
  >
    <aside class="sidebar">
      <div v-if="selectedBlock" class="sidebar-content animate-in">
        <button @click="selectedBlockId = null" class="btn-back">← Ferdig</button>
        <h2 class="sidebar-label">Rediger {{ selectedBlock.type }}</h2>

        <div class="edit-group">
          <label>Innhold</label>
          <input
            v-if="selectedBlock.type === 'Hero'"
            v-model="selectedBlock.content.title"
            class="custom-input"
          />
          <textarea
            v-if="selectedBlock.type === 'Text'"
            v-model="selectedBlock.content.text"
            rows="8"
            class="custom-input"
          ></textarea>
          <input
            v-if="selectedBlock.type === 'Image'"
            v-model="selectedBlock.content.url"
            class="custom-input"
            placeholder="Bilde-URL"
          />
        </div>

        <div class="edit-group" v-if="selectedBlock.type !== 'Image'">
          <label>Tekststørrelse ({{ selectedBlock.content.fontSize }}px)</label>
          <input type="range" min="12" max="100" v-model="selectedBlock.content.fontSize" />

          <label>Tekstfarge</label>
          <input type="color" v-model="selectedBlock.content.color" class="color-picker" />
        </div>

        <button @click="deleteBlock(selectedBlock.id)" class="btn-delete-full">Slett Modul</button>
      </div>

      <div v-else class="sidebar-content">
        <div class="sidebar-section">
          <h2 class="sidebar-label">🎨 Global Stil</h2>
          <div class="control-item">
            <label>Bakgrunnsfarge på siden</label>
            <input type="color" v-model="store.theme.backgroundColor" class="color-picker" />
          </div>
          <div class="control-item">
            <label>Overskrift-font</label>
            <select v-model="store.theme.titleFont">
              <option v-for="f in fonts" :key="f.value" :value="f.value">{{ f.name }}</option>
            </select>
          </div>
          <div class="control-item">
            <label>Brødtekst-font</label>
            <select v-model="store.theme.bodyFont">
              <option v-for="f in fonts" :key="f.value" :value="f.value">{{ f.name }}</option>
            </select>
          </div>
        </div>

        <hr class="divider" />

        <div class="sidebar-section">
          <h2 class="sidebar-label">📄 Sider</h2>
          <button @click="createNewPage" class="btn-add-page">+ Ny side</button>
          <nav class="page-list">
            <div
              v-for="p in store.pages"
              :key="p.id"
              @click="goToPage(p.name)"
              :class="['page-item', { active: activePage?.id === p.id }]"
            >
              {{ p.name }}
            </div>
          </nav>
        </div>

        <hr class="divider" />

        <div class="sidebar-section">
          <h2 class="sidebar-label">➕ Legg til Rad (Layout)</h2>
          <div class="layout-grid">
            <button @click="store.addSection(activePage?.id, 1)">1 Kolonne</button>
            <button @click="store.addSection(activePage?.id, 2)">2 Kolonner</button>
            <button @click="store.addSection(activePage?.id, 3)">3 Kolonner</button>
          </div>
        </div>
      </div>
    </aside>

    <main class="canvas" :style="{ backgroundColor: 'var(--page-bg)' }">
      <draggable
        v-if="activePage"
        v-model="activePage.sections"
        item-key="id"
        handle=".section-grab"
        class="page-builder"
      >
        <template #item="{ element: section, index }">
          <div class="section-wrapper">
            <div class="section-toolbar">
              <span class="section-grab" title="Dra for å flytte rad">⠿</span>
              <button @click="deleteSection(index)" class="btn-section-del" title="Slett rad">
                ×
              </button>
            </div>

            <draggable
              v-model="section.blocks"
              group="content-blocks"
              item-key="id"
              :class="['grid-container', section.gridClass]"
            >
              <template #item="{ element: block }">
                <div
                  class="block-preview"
                  :class="{ active: selectedBlockId === block.id }"
                  @click.stop="selectedBlockId = block.id"
                >
                  <div
                    :style="{
                      'font-family':
                        block.type === 'Hero' ? 'var(--title-font)' : 'var(--body-font)',
                    }"
                  >
                    <HeroBlock v-if="block.type === 'Hero'" :content="block.content" />
                    <TextBlock v-if="block.type === 'Text'" :content="block.content" />
                    <ImageBlock v-if="block.type === 'Image'" :content="block.content" />
                  </div>
                </div>
              </template>

              <template #footer>
                <div class="section-footer-btns">
                  <button @click="addBlockToSection(section, 'Hero')">+ Overskrift</button>
                  <button @click="addBlockToSection(section, 'Text')">+ Tekst</button>
                  <button @click="addBlockToSection(section, 'Image')">+ Bilde</button>
                </div>
              </template>
            </draggable>
          </div>
        </template>
      </draggable>
    </main>
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Lora&family=Montserrat:wght@700&family=Playfair+Display:wght@700&family=Quicksand:wght@500&display=swap');

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
.editor-container {
  display: flex;
  height: 100vh;
  font-family: 'Inter', sans-serif;
  background: #eef1f4;
  color: #333;
}

/* SIDEBAR STIL */
.sidebar {
  width: 320px;
  background: white;
  border-right: 1px solid #ddd;
  overflow-y: auto;
  z-index: 100;
  box-shadow: 5px 0 15px rgba(0, 0, 0, 0.05);
}
.sidebar-content {
  padding: 30px;
}
.sidebar-label {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 1.2px;
  color: #999;
  margin-bottom: 20px;
  font-weight: 700;
}

.btn-back {
  background: #42b883;
  color: white;
  border: none;
  padding: 8px 15px;
  border-radius: 6px;
  cursor: pointer;
  margin-bottom: 20px;
  font-weight: 600;
  width: 100%;
}
.custom-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  margin-bottom: 15px;
  font-family: inherit;
  font-size: 0.9rem;
}
.edit-group {
  margin-bottom: 25px;
}
.edit-group label {
  display: block;
  font-size: 0.85rem;
  margin-bottom: 8px;
  color: #666;
}

.color-picker {
  width: 100%;
  height: 40px;
  border: 1px solid #ddd;
  border-radius: 6px;
  cursor: pointer;
  background: none;
  padding: 2px;
}
select,
.btn-add-page {
  width: 100%;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #ddd;
  margin-bottom: 10px;
  background: white;
  cursor: pointer;
}
.btn-add-page {
  background: #f0fff4;
  color: #2e7d32;
  border-color: #c3e6cb;
  font-weight: 600;
}

.page-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.page-item {
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.2s;
  font-size: 0.9rem;
}
.page-item:hover {
  background: #f5f5f5;
}
.page-item.active {
  background: #42b883;
  color: white;
  font-weight: 600;
}

.layout-grid {
  display: grid;
  gap: 10px;
}
.layout-grid button {
  padding: 12px;
  border: 1px solid #eee;
  border-radius: 8px;
  background: #fafafa;
  cursor: pointer;
  text-align: left;
}
.layout-grid button:hover {
  border-color: #42b883;
  background: white;
}

.btn-delete-full {
  width: 100%;
  padding: 12px;
  border: none;
  background: #fff1f0;
  color: #cf1322;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  margin-top: 20px;
}

/* CANVAS / LERRET */
.canvas {
  flex: 1;
  overflow-y: auto;
  padding: 60px;
  transition: 0.3s;
}
.page-builder {
  max-width: 1100px;
  margin: 0 auto;
  min-height: 100%;
}

/* SEKSJONS-RADER */
.section-wrapper {
  background: white;
  margin-bottom: 50px;
  border-radius: 12px;
  position: relative;
  border: 1px dashed #ccc;
  transition: 0.3s;
}
.section-wrapper:hover {
  border-style: solid;
  border-color: #42b883;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
}

.section-toolbar {
  position: absolute;
  left: -45px;
  top: 15px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  opacity: 0.3;
  transition: 0.2s;
}
.section-wrapper:hover .section-toolbar {
  opacity: 1;
}
.section-grab {
  cursor: grab;
  font-size: 24px;
  color: #666;
}
.btn-section-del {
  border: none;
  background: #ffeded;
  color: #ff4757;
  width: 30px;
  height: 30px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 20px;
}

/* GRID SYSTEM */
.grid-container {
  display: grid;
  gap: 30px;
  padding: 50px;
  min-height: 150px;
}
.cols-1 {
  grid-template-columns: 1fr;
}
.cols-2 {
  grid-template-columns: 1fr 1fr;
}
.cols-3 {
  grid-template-columns: 1fr 1fr 1fr;
}

/* BLOKK FORHÅNDSVISNING */
.block-preview {
  padding: 20px;
  border-radius: 8px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: 0.2s;
  position: relative;
}
.block-preview:hover {
  background: rgba(66, 184, 131, 0.03);
  border-color: #42b88333;
}
.block-preview.active {
  border-color: #42b883;
  background: #f0fff4;
  box-shadow: 0 4px 12px rgba(66, 184, 131, 0.1);
}

/* KNAPPER INNI RADEN */
.section-footer-btns {
  grid-column: 1 / -1;
  display: flex;
  justify-content: center;
  gap: 15px;
  padding: 20px;
  border-top: 1px solid #f0f0f0;
  opacity: 0;
  transition: 0.2s;
}
.section-wrapper:hover .section-footer-btns {
  opacity: 1;
}
.section-footer-btns button {
  padding: 8px 18px;
  border-radius: 20px;
  border: 1px solid #42b883;
  background: white;
  color: #42b883;
  font-size: 0.8rem;
  cursor: pointer;
  font-weight: 600;
}
.section-footer-btns button:hover {
  background: #42b883;
  color: white;
}

.divider {
  border: none;
  border-top: 1px solid #eee;
  margin: 15px 0;
}
.animate-in {
  animation: slideIn 0.3s ease-out;
}
@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* Globale tekststiler */
h1,
h2,
h3 {
  font-family: var(--title-font);
  line-height: 1.2;
  margin-bottom: 10px;
}
p,
div {
  font-family: var(--body-font);
  line-height: 1.6;
}
</style>
