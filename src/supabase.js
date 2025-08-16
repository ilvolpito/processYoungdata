import { createClient } from '@supabase/supabase-js'

// Configuration avec vos vraies clés Supabase
const supabaseUrl = 'https://lukhunovzxkwhkptoffp.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx1a2h1bm92enhrd2hrcHRvZmZwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUzNTkwNjAsImV4cCI6MjA3MDkzNTA2MH0.RRPhKSn2GE9IgstbeaYyKR2ZlkW0oQ_nPACnui4wKGk'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Fonctions utilitaires pour l'application
export const supabaseAPI = {
  // Récupérer toutes les phases avec leurs cartes
  async getPhases() {
    const { data: phases, error: phasesError } = await supabase
      .from('phases')
      .select('*')
      .order('position')

    if (phasesError) throw phasesError

    const { data: cards, error: cardsError } = await supabase
      .from('cards')
      .select('*')
      .order('position')

    if (cardsError) throw cardsError

    // Regrouper les cartes par phase
    const phasesWithCards = phases.map(phase => ({
      ...phase,
      cards: cards.filter(card => card.phase_id === phase.id)
    }))

    return phasesWithCards
  },

  // Récupérer une carte spécifique
  async getCard(cardId) {
    const { data, error } = await supabase
      .from('cards')
      .select('*')
      .eq('id', cardId)
      .single()

    if (error) throw error
    return data
  },

  // Sauvegarder une carte
  async saveCard(cardId, cardData) {
    const { data, error } = await supabase
      .from('cards')
      .upsert({
        id: cardId,
        name: cardData.name,
        description: cardData.description,
        responsible: cardData.responsible,
        status: cardData.status,
        notes: cardData.notes,
        canva_link: cardData.canvaLink,
        updated_at: new Date().toISOString()
      })
      .select()

    if (error) throw error
    return data
  },

  // Ajouter une nouvelle carte
  async addCard(phaseId, cardData) {
    try {
      // Récupérer la position maximale dans cette phase
      const { data: maxPosition, error: maxError } = await supabase
        .from('cards')
        .select('position')
        .eq('phase_id', phaseId)
        .order('position', { ascending: false })
        .limit(1)

      if (maxError) {
        console.warn('Erreur récupération position:', maxError)
      }

      const newPosition = maxPosition?.[0]?.position ? maxPosition[0].position + 1 : 1

      console.log('Insertion carte:', {
        id: cardData.id,
        phase_id: phaseId,
        name: cardData.name,
        type: cardData.type || 'standard',
        position: newPosition
      })

      const { data, error } = await supabase
        .from('cards')
        .insert({
          id: cardData.id,
          phase_id: phaseId,
          name: cardData.name,
          type: cardData.type || 'standard',
          position: newPosition
        })
        .select()

      if (error) {
        console.error('Erreur insertion Supabase:', error)
        throw error
      }
      
      console.log('Carte ajoutée avec succès:', data)
      return data
    } catch (err) {
      console.error('Erreur dans addCard:', err)
      throw err
    }
  },

  // Supprimer une carte
  async deleteCard(cardId) {
    const { error } = await supabase
      .from('cards')
      .delete()
      .eq('id', cardId)

    if (error) throw error
    return true
  },

  // Ajouter une nouvelle phase
  async addPhase(phaseData) {
    // Récupérer la position maximale
    const { data: maxPosition } = await supabase
      .from('phases')
      .select('position')
      .order('position', { ascending: false })
      .limit(1)

    const newPosition = maxPosition?.[0]?.position ? maxPosition[0].position + 1 : 1

    const { data, error } = await supabase
      .from('phases')
      .insert({
        id: phaseData.id,
        name: phaseData.name,
        color: phaseData.color,
        trigger_text: phaseData.trigger,
        position: newPosition
      })
      .select()

    if (error) throw error
    return data
  },

  // Supprimer une phase (et toutes ses cartes)
  async deletePhase(phaseId) {
    const { error } = await supabase
      .from('phases')
      .delete()
      .eq('id', phaseId)

    if (error) throw error
    return true
  }
}