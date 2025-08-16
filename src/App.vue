<template>
  <div id="app">
    <div class="container">
      <!-- Header amélioré mais simple -->
      <div class="header">
        <div class="title-section">
          <h1 class="main-title">
            <span class="title-icon">⚡</span>
            ProcessFlow Manager
          </h1>
          <div class="subtitle">Processus Commercial Interactif</div>
        </div>
        
        <div class="header-stats">
          <div class="stat-badge">
            <span class="stat-number">{{ phases.length }}</span>
            <span class="stat-label">Phases</span>
          </div>
          <div class="stat-badge">
            <span class="stat-number">{{ totalCards }}</span>
            <span class="stat-label">Cartes</span>
          </div>
        </div>
        
        <div class="controls">
          <div class="supabase-status" :class="{ connected: supabaseConnected, disconnected: !supabaseConnected }">
            <span class="status-dot"></span>
            <span v-if="supabaseConnected">Connecté</span>
            <span v-else>Mode Local</span>
          </div>
          
          <button class="btn btn-secondary" @click="showImportModal" title="Importer des données">
            📥 Importer
          </button>
          <button class="btn btn-secondary" @click="exportData" title="Exporter les données">
            📊 Exporter
          </button>
          <button class="btn btn-info" @click="loadFromSupabase" v-if="supabaseConnected" title="Synchroniser">
            🔄 Sync
          </button>
          <button class="btn btn-primary" @click="addNewPhase">
            ➕ Nouvelle Phase
          </button>
        </div>
      </div>

      <!-- Navigation simple des phases -->
      <div class="phase-nav" v-if="phases.length > 3">
        <div class="nav-title">Navigation rapide :</div>
        <div class="nav-buttons">
          <button 
            v-for="(phase, index) in phases" 
            :key="phase.id"
            class="nav-btn"
            :class="{ active: activePhaseIndex === index }"
            @click="scrollToPhase(index)"
          >
            {{ index + 1 }}. {{ phase.name.replace(/^\d+\.\s*/, '').substring(0, 15) }}...
          </button>
        </div>
      </div>
      
      <!-- Process flow horizontal comme avant mais amélioré -->
      <div class="process-flow" ref="processFlow">
        <div 
          v-for="(phase, index) in phases" 
          :key="phase.id"
          :ref="el => phaseRefs[index] = el"
          class="phase"
          :class="[`phase-${index + 1}`, { 'phase-highlighted': activePhaseIndex === index }]"
        >
          <!-- Indicateur de progression -->
          <div class="phase-progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: getPhaseProgress(phase) + '%' }"
            ></div>
          </div>
          
          <!-- Header de phase -->
          <div class="phase-header-container">
            <div class="phase-header">
              <span class="phase-number">{{ index + 1 }}</span>
              {{ phase.name.replace(/^\d+\.\s*/, '') }}
            </div>
            <div class="phase-actions">
              <button 
                class="btn-icon btn-add" 
                @click="addNewCard(phase.id)"
                title="Ajouter une carte"
              >
                ➕
              </button>
              <button 
                class="btn-icon btn-delete" 
                @click="deletePhase(phase.id)"
                v-if="phases.length > 1"
                title="Supprimer cette phase"
              >
                🗑️
              </button>
            </div>
          </div>
          
          <!-- Déclencheur -->
          <div class="trigger">
            <span class="trigger-icon">🎯</span>
            {{ phase.trigger }}
          </div>
          
          <!-- Cartes avec design amélioré -->
          <div class="cards-container">
            <transition-group name="card-fade" tag="div">
              <div 
                v-for="card in phase.cards"
                :key="card.id"
                class="card-item"
              >
                <div 
                  class="card"
                  :class="[card.type, getCardStatusClass(card.id)]"
                  @click="openDocModal(card.id, card.name)"
                  :title="getCardStatusText(card.id)"
                  :style="getCardStyle(card.id)"
                >
                  <span class="card-icon">{{ getCardIcon(card.type) }}</span>
                  <span class="card-text">{{ card.name }}</span>
                  
                  <!-- Bouton Canva si un lien existe -->
                  <button 
                    v-if="hasCanvaLink(card.id)"
                    class="canva-btn" 
                    @click.stop="openCanvaTemplate(card.id)"
                    title="Ouvrir le template Canva"
                  >
                    🎨 Template
                  </button>
                  
                  <div class="card-status-dot" :class="getCardStatusClass(card.id)"></div>
                  <button 
                    class="card-delete" 
                    @click.stop="deleteCardDirect(card.id)"
                    title="Supprimer cette carte"
                  >
                    ❌
                  </button>
                </div>
              </div>
            </transition-group>
            
            <!-- Bouton d'ajout -->
            <div class="add-card-btn" @click="addNewCard(phase.id)">
              <span class="add-icon">➕</span>
              <span class="add-text">Ajouter une carte</span>
            </div>
          </div>
          
          <!-- Flèche -->
          <div class="arrow" v-if="index < phases.length - 1"></div>
        </div>
      </div>
      
      <!-- Stats section simple -->
      <div class="summary-section">
        <h3 class="summary-title">📊 Résumé</h3>
        <div class="summary-stats">
          <div class="summary-item">
            <span class="summary-label">Total :</span>
            <span class="summary-value">{{ totalCards }} cartes</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">Terminées :</span>
            <span class="summary-value success">{{ completedCards }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">En cours :</span>
            <span class="summary-value warning">{{ inProgressCards }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">Progression :</span>
            <span class="summary-value">{{ Math.round((completedCards / totalCards) * 100) || 0 }}%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Modales inchangées -->
    <div v-if="showModal" class="modal" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">{{ modalTitle }}</h2>
          <span class="close" @click="closeModal">&times;</span>
        </div>
        <form @submit.prevent="saveDocument">
          <div class="form-group">
            <label class="form-label">Nom du document</label>
            <input type="text" class="form-input" v-model="currentDoc.name" placeholder="Nom du document">
          </div>
          <div class="form-group">
            <label class="form-label">Description</label>
            <textarea class="form-textarea" v-model="currentDoc.description" placeholder="Description détaillée du document..."></textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Responsable</label>
            <input type="text" class="form-input" v-model="currentDoc.responsible" placeholder="Qui est responsable ?">
          </div>
          <div class="form-group">
            <label class="form-label">Statut</label>
            <select class="form-input" v-model="currentDoc.status">
              <option value="">À faire</option>
              <option value="in-progress">En cours</option>
              <option value="complete">Terminé</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Lien Canva Template</label>
            <input type="url" class="form-input" v-model="currentDoc.canvaLink" placeholder="https://www.canva.com/design/...">
          </div>
          <div class="form-group">
            <label class="form-label">Notes</label>
            <textarea class="form-textarea" v-model="currentDoc.notes" placeholder="Notes complémentaires..."></textarea>
          </div>
          <div class="modal-actions">
            <button 
              type="button" 
              class="btn btn-danger" 
              @click="deleteCard" 
              v-if="currentDocId"
            >
              🗑️ Supprimer
            </button>
            <button type="submit" class="btn btn-success">💾 Sauvegarder</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal pour ajouter une phase -->
    <div v-if="showPhaseModal" class="modal" @click="closePhaseModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">➕ Ajouter une nouvelle phase</h2>
          <span class="close" @click="closePhaseModal">&times;</span>
        </div>
        <form @submit.prevent="saveNewPhase">
          <div class="form-group">
            <label class="form-label">Nom de la phase</label>
            <input type="text" class="form-input" v-model="newPhase.name" placeholder="Ex: 7. MAINTENANCE" required>
          </div>
          <div class="form-group">
            <label class="form-label">Couleur</label>
            <select class="form-input" v-model="newPhase.color" required>
              <option value="#3498db">🔵 Bleu</option>
              <option value="#e74c3c">🔴 Rouge</option>
              <option value="#f39c12">🟠 Orange</option>
              <option value="#27ae60">🟢 Vert</option>
              <option value="#9b59b6">🟣 Violet</option>
              <option value="#34495e">⚫ Gris foncé</option>
              <option value="#e67e22">🟤 Marron</option>
              <option value="#1abc9c">🟢 Turquoise</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Déclencheur</label>
            <input type="text" class="form-input" v-model="newPhase.trigger" placeholder="Ex: 🎯 Client récurrent" required>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" @click="closePhaseModal">Annuler</button>
            <button type="submit" class="btn btn-success">💾 Créer la phase</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal de confirmation -->
    <div v-if="showConfirmModal" class="modal" @click="cancelConfirm">
      <div class="modal-content confirm-modal" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">{{ confirmTitle }}</h2>
        </div>
        <div class="confirm-message">
          {{ confirmMessage }}
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" @click="cancelConfirm">Annuler</button>
          <button type="button" class="btn btn-danger" @click="executeConfirm">{{ confirmButtonText }}</button>
        </div>
      </div>
    </div>

    <!-- Modal de notification -->
    <div v-if="showNotificationModal" class="modal" @click="closeNotification">
      <div class="modal-content notification-modal" @click.stop>
        <div class="notification-header" :class="notificationType">
          <div class="notification-icon">
            <span v-if="notificationType === 'success'">✅</span>
            <span v-else-if="notificationType === 'error'">❌</span>
            <span v-else-if="notificationType === 'warning'">⚠️</span>
            <span v-else>ℹ️</span>
          </div>
          <h3 class="notification-title">{{ notificationTitle }}</h3>
        </div>
        <div class="notification-message">
          {{ notificationMessage }}
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-primary" @click="closeNotification">OK</button>
        </div>
      </div>
    </div>

    <!-- Modal pour saisie de texte -->
    <div v-if="showPromptModal" class="modal" @click="cancelPrompt">
      <div class="modal-content prompt-modal" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">{{ promptTitle }}</h2>
        </div>
        <div class="form-group">
          <label class="form-label">{{ promptLabel }}</label>
          <input 
            ref="promptInput"
            type="text" 
            class="form-input" 
            v-model="promptValue" 
            :placeholder="promptPlaceholder"
            @keyup.enter="executePrompt"
          >
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" @click="cancelPrompt">Annuler</button>
          <button type="button" class="btn btn-success" @click="executePrompt" :disabled="!promptValue.trim()">Créer</button>
        </div>
      </div>
    </div>

    <!-- Input caché pour import -->
    <input ref="fileInput" type="file" accept=".json" style="display: none" @change="handleFileImport">
  </div>
</template>

<script>
import { ref, reactive, onMounted, computed, nextTick, onUnmounted } from 'vue'

// Import Supabase de manière sécurisée
let supabaseAPI = null
try {
  const supabaseModule = await import('./supabase.js')
  supabaseAPI = supabaseModule.supabaseAPI
  console.log('✅ Supabase connecté')
} catch (error) {
  console.warn('⚠️ Supabase non disponible, mode local activé')
}

export default {
  name: 'App',
  setup() {
    const showModal = ref(false)
    const showPhaseModal = ref(false)
    const showConfirmModal = ref(false)
    const showNotificationModal = ref(false)
    const showPromptModal = ref(false)
    
    const modalTitle = ref('')
    const currentDocId = ref(null)
    const fileInput = ref(null)
    const promptInput = ref(null)
    const supabaseConnected = ref(!!supabaseAPI)
    
    // Variables pour les modales personnalisées
    const confirmTitle = ref('')
    const confirmMessage = ref('')
    const confirmButtonText = ref('Confirmer')
    const confirmCallback = ref(null)
    
    const notificationType = ref('success')
    const notificationTitle = ref('')
    const notificationMessage = ref('')
    
    const promptTitle = ref('')
    const promptLabel = ref('')
    const promptPlaceholder = ref('')
    const promptValue = ref('')
    const promptCallback = ref(null)
    
    const processData = reactive({})
    
    // Navigation
    const activePhaseIndex = ref(0)
    const phaseRefs = ref([])
    
    // Variables calculées pour les statistiques
    const totalCards = computed(() => {
      return phases.reduce((total, phase) => total + phase.cards.length, 0)
    })
    
    const completedCards = computed(() => {
      return Object.values(processData).filter(card => card.status === 'complete').length
    })
    
    const inProgressCards = computed(() => {
      return Object.values(processData).filter(card => card.status === 'in-progress').length
    })
    
    // Phases initialisées vides - seront chargées depuis Supabase ou localStorage
    const phases = reactive([])
    
    const currentDoc = reactive({
      name: '',
      description: '',
      responsible: '',
      status: '',
      notes: '',
      canvaLink: ''
    })

    const newPhase = reactive({
      name: '',
      color: '#3498db',
      trigger: ''
    })

    // Fonctions utilitaires UX
    const scrollToPhase = (index) => {
      activePhaseIndex.value = index
      if (phaseRefs.value[index]) {
        phaseRefs.value[index].scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        })
      }
    }

    const getCardIcon = (type) => {
      const icons = {
        'standard': '📄',
        'conditional': '⚠️',
        'internal': '🔒'
      }
      return icons[type] || '📄'
    }

    const getCardStatusClass = (cardId) => {
      const data = processData[cardId]
      if (!data || !data.status) return 'status-pending'
      return `status-${data.status}`
    }

    const getCardStatusText = (cardId) => {
      const data = processData[cardId]
      const statusTexts = {
        'complete': 'Terminé',
        'in-progress': 'En cours',
        '': 'À faire'
      }
      return statusTexts[data?.status || ''] || 'À faire'
    }

    // Nouvelle fonction pour les styles dynamiques des cartes
    const getCardStyle = (cardId) => {
      const data = processData[cardId]
      const status = data?.status || ''
      
      // Couleurs de base selon le statut
      const statusColors = {
        'complete': {
          background: 'linear-gradient(135deg, #d4edda, #ffffff)',
          borderColor: '#27ae60',
          boxShadow: '0 2px 8px rgba(39, 174, 96, 0.15)'
        },
        'in-progress': {
          background: 'linear-gradient(135deg, #fff3cd, #ffffff)',
          borderColor: '#f39c12',
          boxShadow: '0 2px 8px rgba(243, 156, 18, 0.15)'
        },
        '': {
          background: 'linear-gradient(135deg, #f8f9fa, #ffffff)',
          borderColor: '#dee2e6',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)'
        }
      }
      
      const style = statusColors[status] || statusColors['']
      
      return {
        background: style.background,
        borderColor: style.borderColor,
        boxShadow: style.boxShadow
      }
    }

    // Fonction pour vérifier si une carte a un lien Canva
    const hasCanvaLink = (cardId) => {
      const data = processData[cardId]
      return data?.canvaLink && data.canvaLink.trim().length > 0
    }

    // Fonction pour ouvrir le template Canva
    const openCanvaTemplate = (cardId) => {
      const data = processData[cardId]
      if (data?.canvaLink) {
        // Valider que c'est bien un lien Canva
        if (data.canvaLink.includes('canva.com')) {
          window.open(data.canvaLink, '_blank', 'noopener,noreferrer')
          showNotification('info', 'Template Canva', 'Le template s\'ouvre dans un nouvel onglet')
        } else {
          showNotification('warning', 'Lien invalide', 'Ce lien ne semble pas être un template Canva valide')
        }
      }
    }

    const getPhaseProgress = (phase) => {
      if (phase.cards.length === 0) return 0
      const completed = phase.cards.filter(card => 
        processData[card.id]?.status === 'complete'
      ).length
      return Math.round((completed / phase.cards.length) * 100)
    }

    // Toutes les autres fonctions restent identiques...
    // [Le reste du code JavaScript reste exactement pareil]

    // Fonctions pour les modales personnalisées
    const showConfirm = (title, message, callback, buttonText = 'Confirmer') => {
      confirmTitle.value = title
      confirmMessage.value = message
      confirmButtonText.value = buttonText
      confirmCallback.value = callback
      showConfirmModal.value = true
    }

    const cancelConfirm = () => {
      showConfirmModal.value = false
      confirmCallback.value = null
    }

    const executeConfirm = () => {
      if (confirmCallback.value) {
        confirmCallback.value()
      }
      showConfirmModal.value = false
      confirmCallback.value = null
    }

    const showNotification = (type, title, message) => {
      notificationType.value = type
      notificationTitle.value = title
      notificationMessage.value = message
      showNotificationModal.value = true
    }

    const closeNotification = () => {
      showNotificationModal.value = false
    }

    const showPrompt = (title, label, placeholder, callback) => {
      promptTitle.value = title
      promptLabel.value = label
      promptPlaceholder.value = placeholder
      promptValue.value = ''
      promptCallback.value = callback
      showPromptModal.value = true
      
      setTimeout(() => {
        if (promptInput.value) {
          promptInput.value.focus()
        }
      }, 100)
    }

    const cancelPrompt = () => {
      showPromptModal.value = false
      promptCallback.value = null
      promptValue.value = ''
    }

    const executePrompt = () => {
      if (promptValue.value.trim() && promptCallback.value) {
        promptCallback.value(promptValue.value.trim())
      }
      showPromptModal.value = false
      promptCallback.value = null
      promptValue.value = ''
    }

    const closePhaseModal = () => {
      showPhaseModal.value = false
      newPhase.name = ''
      newPhase.color = '#3498db'
      newPhase.trigger = ''
    }

    // Charger les phases depuis Supabase
    const loadFromSupabase = async () => {
      if (!supabaseAPI) return false
      
      try {
        console.log('🔄 Chargement depuis Supabase...')
        const phasesData = await supabaseAPI.getPhases()
        
        const formattedPhases = phasesData.map(phase => ({
          id: phase.id,
          name: phase.name,
          color: phase.color,
          trigger: phase.trigger_text,
          cards: phase.cards.map(card => ({
            id: card.id,
            name: card.name,
            type: card.type
          }))
        }))
        
        phases.splice(0, phases.length, ...formattedPhases)
        console.log('✅ Données chargées depuis Supabase')
        return true
      } catch (error) {
        console.error('❌ Erreur Supabase:', error)
        return false
      }
    }

    const openDocModal = async (docId, title) => {
      currentDocId.value = docId
      modalTitle.value = title
      
      if (supabaseAPI) {
        try {
          const cardData = await supabaseAPI.getCard(docId)
          currentDoc.name = cardData.name || title
          currentDoc.description = cardData.description || ''
          currentDoc.responsible = cardData.responsible || ''
          currentDoc.status = cardData.status || ''
          currentDoc.notes = cardData.notes || ''
          currentDoc.canvaLink = cardData.canva_link || ''
          showModal.value = true
          return
        } catch (error) {
          console.warn('Fallback sur données locales:', error)
        }
      }
      
      const data = processData[docId] || {}
      currentDoc.name = data.name || title
      currentDoc.description = data.description || ''
      currentDoc.responsible = data.responsible || ''
      currentDoc.status = data.status || ''
      currentDoc.notes = data.notes || ''
      currentDoc.canvaLink = data.canvaLink || ''
      
      showModal.value = true
    }

    const closeModal = () => {
      showModal.value = false
      currentDocId.value = null
    }

    const saveDocument = async () => {
      if (!currentDocId.value) return
      
      processData[currentDocId.value] = {
        name: currentDoc.name,
        description: currentDoc.description,
        responsible: currentDoc.responsible,
        status: currentDoc.status,
        notes: currentDoc.notes,
        canvaLink: currentDoc.canvaLink,
        lastModified: new Date().toISOString()
      }
      localStorage.setItem('processData', JSON.stringify(processData))
      
      if (supabaseAPI) {
        try {
          await supabaseAPI.saveCard(currentDocId.value, {
            name: currentDoc.name,
            description: currentDoc.description,
            responsible: currentDoc.responsible,
            status: currentDoc.status,
            notes: currentDoc.notes,
            canvaLink: currentDoc.canvaLink
          })
          console.log('✅ Sauvegardé dans Supabase')
          closeModal()
          showNotification('success', 'Succès', 'Document sauvegardé dans Supabase !')
          return
        } catch (error) {
          console.warn('Erreur Supabase, sauvegarde locale seulement:', error)
        }
      }
      
      closeModal()
      showNotification('success', 'Succès', 'Document sauvegardé localement !')
    }

    const addNewCard = (phaseId) => {
      showPrompt(
        'Nouvelle carte',
        'Nom de la carte',
        'Ex: Contrat de vente',
        async (cardName) => {
          const cardId = `card-${Date.now()}`
          
          const phase = phases.find(p => p.id === phaseId)
          if (phase) {
            phase.cards.push({
              id: cardId,
              name: cardName,
              type: 'standard'
            })
            
            processData[cardId] = {
              name: cardName,
              description: '',
              responsible: '',
              status: '',
              notes: '',
              canvaLink: '',
              lastModified: new Date().toISOString()
            }
            localStorage.setItem('processData', JSON.stringify(processData))
            localStorage.setItem('phases', JSON.stringify(phases))
            
            if (supabaseAPI) {
              try {
                await supabaseAPI.addCard(phaseId, {
                  id: cardId,
                  name: cardName,
                  type: 'standard'
                })
                console.log('✅ Carte ajoutée dans Supabase')
                showNotification('success', 'Succès', 'Carte ajoutée dans Supabase !')
              } catch (error) {
                console.warn('Erreur Supabase, ajout local seulement:', error)
                showNotification('warning', 'Attention', 'Carte ajoutée localement (Supabase indisponible)')
              }
            } else {
              showNotification('success', 'Succès', 'Carte ajoutée localement !')
            }
          }
        }
      )
    }

    const deleteCard = async () => {
      if (currentDocId.value) {
        showConfirm(
          'Supprimer la carte',
          'Êtes-vous sûr de vouloir supprimer cette carte ?',
          async () => {
            await deleteCardDirect(currentDocId.value)
            closeModal()
          },
          'Supprimer'
        )
      }
    }

    const deleteCardDirect = async (cardId) => {
      showConfirm(
        'Supprimer la carte',
        'Êtes-vous sûr de vouloir supprimer cette carte ?',
        async () => {
          phases.forEach(phase => {
            const cardIndex = phase.cards.findIndex(card => card.id === cardId)
            if (cardIndex !== -1) {
              phase.cards.splice(cardIndex, 1)
            }
          })
          
          delete processData[cardId]
          localStorage.setItem('processData', JSON.stringify(processData))
          localStorage.setItem('phases', JSON.stringify(phases))
          
          if (supabaseAPI) {
            try {
              await supabaseAPI.deleteCard(cardId)
              console.log('✅ Carte supprimée de Supabase')
              showNotification('success', 'Succès', 'Carte supprimée de Supabase !')
              return
            } catch (error) {
              console.warn('Erreur Supabase, suppression locale seulement:', error)
            }
          }
          
          showNotification('success', 'Succès', 'Carte supprimée localement !')
        },
        'Supprimer'
      )
    }

    const addNewPhase = () => {
      showPhaseModal.value = true
    }

    const saveNewPhase = async () => {
      if (!newPhase.name || !newPhase.trigger) {
        showNotification('error', 'Erreur', 'Veuillez remplir tous les champs')
        return
      }

      const phaseId = `phase-${Date.now()}`
      
      const phaseData = {
        id: phaseId,
        name: newPhase.name,
        color: newPhase.color,
        trigger: newPhase.trigger,
        cards: []
      }
      
      phases.push(phaseData)
      localStorage.setItem('phases', JSON.stringify(phases))
      
      if (supabaseAPI) {
        try {
          await supabaseAPI.addPhase(phaseData)
          console.log('✅ Phase ajoutée dans Supabase')
          showNotification('success', 'Succès', 'Phase ajoutée dans Supabase !')
        } catch (error) {
          console.warn('Erreur Supabase, ajout local seulement:', error)
          showNotification('warning', 'Attention', 'Phase ajoutée localement (Supabase indisponible)')
        }
      } else {
        showNotification('success', 'Succès', 'Phase ajoutée localement !')
      }
      
      closePhaseModal()
    }

    const deletePhase = async (phaseId) => {
      if (phases.length <= 1) {
        showNotification('error', 'Erreur', 'Impossible de supprimer la dernière phase !')
        return
      }

      const phase = phases.find(p => p.id === phaseId)
      if (!phase) return

      const confirmMessage = phase.cards.length > 0 
        ? `Êtes-vous sûr de vouloir supprimer la phase "${phase.name}" et ses ${phase.cards.length} carte(s) ?`
        : `Êtes-vous sûr de vouloir supprimer la phase "${phase.name}" ?`

      showConfirm(
        'Supprimer la phase',
        confirmMessage,
        async () => {
          const phaseIndex = phases.findIndex(p => p.id === phaseId)
          if (phaseIndex !== -1) {
            phase.cards.forEach(card => {
              delete processData[card.id]
            })
            
            phases.splice(phaseIndex, 1)
            
            localStorage.setItem('phases', JSON.stringify(phases))
            localStorage.setItem('processData', JSON.stringify(processData))
            
            if (supabaseAPI) {
              try {
                await supabaseAPI.deletePhase(phaseId)
                console.log('✅ Phase supprimée de Supabase')
                showNotification('success', 'Succès', 'Phase supprimée de Supabase !')
                return
              } catch (error) {
                console.warn('Erreur Supabase, suppression locale seulement:', error)
              }
            }
            
            showNotification('success', 'Succès', 'Phase supprimée localement !')
          }
        },
        'Supprimer'
      )
    }

    const exportData = () => {
      const exportObj = {
        processData: processData,
        phases: phases,
        exportDate: new Date().toISOString()
      }
      
      const dataStr = JSON.stringify(exportObj, null, 2)
      const dataBlob = new Blob([dataStr], { type: 'application/json' })
      const url = URL.createObjectURL(dataBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = `processus-commercial-${new Date().toISOString().split('T')[0]}.json`
      link.click()
      URL.revokeObjectURL(url)
    }

    const showImportModal = () => {
      fileInput.value.click()
    }

    const handleFileImport = (event) => {
      const file = event.target.files[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (e) => {
          try {
            const importedData = JSON.parse(e.target.result)
            
            if (importedData.processData) {
              Object.assign(processData, importedData.processData)
            }
            if (importedData.phases) {
              phases.splice(0, phases.length, ...importedData.phases)
            }
            
            localStorage.setItem('processData', JSON.stringify(processData))
            localStorage.setItem('phases', JSON.stringify(phases))
            showNotification('success', 'Succès', 'Données importées avec succès !')
          } catch (error) {
            showNotification('error', 'Erreur', 'Erreur lors de l\'importation du fichier')
          }
        }
        reader.readAsText(file)
      }
    }

    const getPhaseStatus = (phaseNumber) => {
      return Math.random() > 0.5 ? 'complete' : 'in-progress'
    }

    onMounted(async () => {
      console.log('🚀 Démarrage de l\'application...')
      
      // Priorité 1 : Essayer de charger depuis Supabase
      const supabaseLoaded = await loadFromSupabase()
      
      if (supabaseLoaded) {
        console.log('✅ Données chargées depuis Supabase')
      } else {
        console.log('⚠️ Supabase indisponible, tentative de chargement local...')
        
        // Priorité 2 : Fallback sur les données locales
        const savedPhases = localStorage.getItem('phases')
        const savedProcessData = localStorage.getItem('processData')
        
        if (savedPhases) {
          try {
            const parsed = JSON.parse(savedPhases)
            phases.splice(0, phases.length, ...parsed)
            console.log('✅ Phases chargées depuis localStorage')
          } catch (error) {
            console.warn('❌ Erreur lors du chargement des phases sauvegardées:', error)
            // Initialiser avec des données par défaut minimales
            initializeDefaultData()
          }
        } else {
          console.log('ℹ️ Aucune donnée locale trouvée, initialisation par défaut')
          initializeDefaultData()
        }
        
        if (savedProcessData) {
          try {
            Object.assign(processData, JSON.parse(savedProcessData))
            console.log('✅ Données de processus chargées depuis localStorage')
          } catch (error) {
            console.warn('❌ Erreur lors du chargement des données de processus:', error)
          }
        }
      }
      
      console.log(`📊 Application prête avec ${phases.length} phases et ${totalCards.value} cartes`)
    })

    // Fonction pour initialiser des données par défaut si rien n'est trouvé
    const initializeDefaultData = () => {
      const defaultPhases = [
        {
          id: 'phase-1',
          name: '1. PREMIER CONTACT',
          color: '#3498db',
          trigger: '🎯 Prospects inbound/outbound',
          cards: [
            { id: 'presentation-pitch', name: '📄 Présentation simplifiée', type: 'standard' },
            { id: 'fiche-prospect', name: '👤 Fiche prospect', type: 'standard' }
          ]
        },
        {
          id: 'phase-2',
          name: '2. ÉTUDE & CHIFFRAGE',
          color: '#e74c3c',
          trigger: '📋 Après premier RDV validé',
          cards: [
            { id: 'devis', name: '💰 Devis standardisé', type: 'standard' },
            { id: 'executive-summary', name: '📋 Executive Summary', type: 'standard' }
          ]
        }
      ]
      
      phases.splice(0, phases.length, ...defaultPhases)
      
      // Sauvegarder ces données par défaut
      localStorage.setItem('phases', JSON.stringify(defaultPhases))
      
      console.log('✅ Données par défaut initialisées')
    }

    return {
      showModal,
      showPhaseModal,
      showConfirmModal,
      showNotificationModal,
      showPromptModal,
      modalTitle,
      currentDoc,
      newPhase,
      processData,
      fileInput,
      promptInput,
      phases,
      supabaseConnected,
      // Navigation et UX
      activePhaseIndex,
      phaseRefs,
      totalCards,
      completedCards,
      inProgressCards,
      scrollToPhase,
      getCardIcon,
      getCardStatusClass,
      getCardStatusText,
      getCardStyle,
      hasCanvaLink,
      openCanvaTemplate,
      getPhaseProgress,
      // Fonctions modales personnalisées
      showConfirm,
      cancelConfirm,
      executeConfirm,
      showNotification,
      closeNotification,
      showPrompt,
      cancelPrompt,
      executePrompt,
      // Variables pour modales
      confirmTitle,
      confirmMessage,
      confirmButtonText,
      notificationType,
      notificationTitle,
      notificationMessage,
      promptTitle,
      promptLabel,
      promptPlaceholder,
      promptValue,
      // Fonctions principales
      openDocModal,
      closeModal,
      closePhaseModal,
      saveDocument,
      exportData,
      showImportModal,
      handleFileImport,
      getPhaseStatus,
      addNewCard,
      deleteCard,
      deleteCardDirect,
      addNewPhase,
      saveNewPhase,
      deletePhase,
      loadFromSupabase,
      initializeDefaultData
    }
  }
}
</script>