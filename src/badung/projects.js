import { UNIQUE_PROJECTS } from '../data/galleryProjects.js'
import { CONTENT_DATA } from '../components/canvas/rooms/Studio/contentData.js'

export const catalog = [...UNIQUE_PROJECTS, ...CONTENT_DATA]
export const featured = ['iragacoffe', 'eastlandbalitour', 'mahaputra'].map((id) =>
  catalog.find((project) => project.id === id),
)

export const initialDemo = { index: 0, step: 0 }

export function demoReducer(state, action) {
  const { index, step } = state
  switch (action) {
    case 'activate':
      return step === 0 ? { index, step: 1 } : state
    case 'explain':
      return { index, step: 2 }
    case 'reset':
      return { index, step: 0 }
    case 'next':
      return { index: (index + 1) % featured.length, step: 0 }
    case 'previous':
      return { index: (index + featured.length - 1) % featured.length, step: 0 }
    default: {
      const selected = featured.findIndex((project) => project.id === action)
      return selected === -1 ? state : { index: selected, step: 0 }
    }
  }
}
