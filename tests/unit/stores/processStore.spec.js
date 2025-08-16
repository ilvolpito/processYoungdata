import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useProcessStore } from '@/stores/processStore'

// Mock @vueuse/core
vi.mock('@vueuse/core', () => ({
  useStorage: vi.fn((key, defaultValue) => {
    return vi.fn(() => defaultValue)
  })
}))

describe('Process Store', () => {
  let store

  beforeEach(() => {
    setActivePinia(createPinia())
    store = useProcessStore()
  })

  describe('Initial State', () => {
    it('should have initial empty phases array', () => {
      expect(store.phases).toEqual([])
    })

    it('should have initial null currentPhaseId', () => {
      expect(store.currentPhaseId).toBeNull()
    })

    it('should have initial false isEditing', () => {
      expect(store.isEditing).toBe(false)
    })
  })

  describe('Getters', () => {
    it('should calculate total cards correctly', () => {
      store.phases = [
        { cards: [{}, {}, {}] },
        { cards: [{}, {}] }
      ]
      expect(store.totalCards).toBe(5)
    })

    it('should calculate estimated duration correctly', () => {
      store.phases = [
        { cards: [{ estimatedDays: 2 }, { estimatedDays: 3 }] },
        { cards: [{ estimatedDays: 1 }] }
      ]
      expect(store.estimatedDuration).toBe(6)
    })
  })

  describe('Actions', () => {
    it('should add a new phase', () => {
      const newPhase = store.addPhase()
      
      expect(newPhase).toHaveProperty('id')
      expect(newPhase).toHaveProperty('title', 'Nouvelle phase')
      expect(newPhase).toHaveProperty('cards')
      expect(newPhase.cards).toEqual([])
      expect(store.phases).toHaveLength(1)
    })

    it('should update a phase', () => {
      const phase = store.addPhase()
      const updatedPhase = { ...phase, title: 'Phase modifiée' }
      
      store.updatePhase(updatedPhase)
      
      expect(store.phases[0].title).toBe('Phase modifiée')
      expect(store.phases[0]).toHaveProperty('updatedAt')
    })

    it('should delete a phase', () => {
      const phase = store.addPhase()
      const phaseId = phase.id
      
      store.deletePhase(phaseId)
      
      expect(store.phases).toHaveLength(0)
    })

    it('should move phase up', () => {
      store.addPhase() // Phase 1
      store.addPhase() // Phase 2
      
      store.movePhase(1, 'up')
      
      expect(store.phases[0].title).toBe('Nouvelle phase')
      expect(store.phases[1].title).toBe('Nouvelle phase')
    })

    it('should move phase down', () => {
      store.addPhase() // Phase 1
      store.addPhase() // Phase 2
      
      store.movePhase(0, 'down')
      
      expect(store.phases[0].title).toBe('Nouvelle phase')
      expect(store.phases[1].title).toBe('Nouvelle phase')
    })

    it('should add card to phase', () => {
      const phase = store.addPhase()
      const cardData = { title: 'Nouvelle tâche', estimatedDays: 2 }
      
      const newCard = store.addCardToPhase(phase.id, cardData)
      
      expect(newCard).toHaveProperty('id')
      expect(newCard.title).toBe('Nouvelle tâche')
      expect(newCard.estimatedDays).toBe(2)
      expect(store.phases[0].cards).toHaveLength(1)
    })

    it('should update card in phase', () => {
      const phase = store.addPhase()
      const card = store.addCardToPhase(phase.id, { title: 'Tâche' })
      const updates = { title: 'Tâche modifiée', estimatedDays: 3 }
      
      const updatedCard = store.updateCardInPhase(phase.id, card.id, updates)
      
      expect(updatedCard.title).toBe('Tâche modifiée')
      expect(updatedCard.estimatedDays).toBe(3)
    })

    it('should delete card from phase', () => {
      const phase = store.addPhase()
      const card = store.addCardToPhase(phase.id, { title: 'Tâche' })
      
      const result = store.deleteCardFromPhase(phase.id, card.id)
      
      expect(result).toBe(true)
      expect(store.phases[0].cards).toHaveLength(0)
    })

    it('should move card in phase', () => {
      const phase = store.addPhase()
      store.addCardToPhase(phase.id, { title: 'Tâche 1' })
      store.addCardToPhase(phase.id, { title: 'Tâche 2' })
      
      const result = store.moveCardInPhase(phase.id, 1, 'up')
      
      expect(result).toBe(true)
      expect(store.phases[0].cards[0].title).toBe('Tâche 2')
      expect(store.phases[0].cards[1].title).toBe('Tâche 1')
    })

    it('should duplicate phase', () => {
      const originalPhase = store.addPhase()
      store.addCardToPhase(originalPhase.id, { title: 'Tâche' })
      
      const duplicatedPhase = store.duplicatePhase(originalPhase.id)
      
      expect(duplicatedPhase.title).toContain('(copie)')
      expect(duplicatedPhase.cards).toHaveLength(1)
      expect(duplicatedPhase.cards[0].title).toContain('(copie)')
      expect(duplicatedPhase.id).not.toBe(originalPhase.id)
    })

    it('should clear all data', () => {
      store.addPhase()
      store.addPhase()
      
      // Mock confirm to return true
      global.confirm = vi.fn(() => true)
      
      store.clearAllData()
      
      expect(store.phases).toHaveLength(0)
      expect(store.currentPhaseId).toBeNull()
      expect(store.isEditing).toBe(false)
    })
  })

  describe('Edge Cases', () => {
    it('should handle moving phase at boundaries', () => {
      store.addPhase()
      
      // Try to move first phase up
      store.movePhase(0, 'up')
      expect(store.phases).toHaveLength(1)
      
      // Try to move first phase down
      store.movePhase(0, 'down')
      expect(store.phases).toHaveLength(1)
    })

    it('should handle moving card at boundaries', () => {
      const phase = store.addPhase()
      const card = store.addCardToPhase(phase.id, { title: 'Tâche' })
      
      // Try to move first card up
      const resultUp = store.moveCardInPhase(phase.id, 0, 'up')
      expect(resultUp).toBe(false)
      
      // Try to move first card down
      const resultDown = store.moveCardInPhase(phase.id, 0, 'down')
      expect(resultDown).toBe(false)
    })

    it('should handle non-existent phase/card operations', () => {
      const result = store.deletePhase('non-existent-id')
      expect(store.phases).toHaveLength(0)
      
      const cardResult = store.deleteCardFromPhase('non-existent-id', 'card-id')
      expect(cardResult).toBe(false)
    })
  })
}) 