import { defineStore } from 'pinia'
import { ref, reactive, watch } from 'vue'

interface Block {
  id: string
  type: 'Hero' | 'Text' | 'Image'
  content: {
    title?: string
    text?: string
    url?: string
    fontSize?: number
    color?: string
  }
}

interface Section {
  id: string
  gridClass: string // cols-1, cols-2, cols-3
  blocks: Block[]
}

interface Page {
  id: string
  name: string
  sections: Section[]
}

export const useSiteStore = defineStore('site', () => {
  const STORAGE_KEY = 'web-builder-grid-v3'
  const savedState = localStorage.getItem(STORAGE_KEY)
  const initialState = savedState ? JSON.parse(savedState) : null

  const theme = reactive(
    initialState?.theme || {
      backgroundColor: '#ffffff',
      titleFont: 'Montserrat, sans-serif',
      bodyFont: 'Inter, sans-serif',
      logoUrl: 'https://via.placeholder.com/150x50?text=LOGO',
    },
  )

  const pages = ref<Page[]>(
    initialState?.pages || [
      {
        id: '1',
        name: 'Hjem',
        sections: [{ id: 'init-sec', gridClass: 'cols-1', blocks: [] }],
      },
    ],
  )

  watch(
    [theme, pages],
    () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme, pages: pages.value }))
    },
    { deep: true },
  )

  function addPage(name: string) {
    const newId = String(Date.now())
    pages.value.push({
      id: newId,
      name,
      sections: [{ id: String(Math.random()), gridClass: 'cols-1', blocks: [] }],
    })
    return newId
  }

  function addSection(pageId: string | undefined, cols: number) {
    if (!pageId) return
    const page = pages.value.find((p) => p.id === pageId)
    if (page) {
      page.sections.push({
        id: String(Math.random()),
        gridClass: `cols-${cols}`,
        blocks: [],
      })
    }
  }

  return { theme, pages, addPage, addSection }
})
