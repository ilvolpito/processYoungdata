/**
 * Utilitaires pour la gestion du stockage local
 */

// Clés de stockage
export const STORAGE_KEYS = {
  PHASES: 'processflow-phases',
  SETTINGS: 'processflow-settings',
  USER_PREFERENCES: 'processflow-user-preferences'
}

// Gestionnaire de stockage local
export class LocalStorageManager {
  constructor() {
    this.storage = window.localStorage
  }

  // Sauvegarder des données
  save(key, data) {
    try {
      const serializedData = JSON.stringify(data)
      this.storage.setItem(key, serializedData)
      return true
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error)
      return false
    }
  }

  // Charger des données
  load(key, defaultValue = null) {
    try {
      const serializedData = this.storage.getItem(key)
      if (serializedData === null) {
        return defaultValue
      }
      return JSON.parse(serializedData)
    } catch (error) {
      console.error('Erreur lors du chargement:', error)
      return defaultValue
    }
  }

  // Supprimer des données
  remove(key) {
    try {
      this.storage.removeItem(key)
      return true
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
      return false
    }
  }

  // Vérifier si une clé existe
  has(key) {
    return this.storage.getItem(key) !== null
  }

  // Obtenir toutes les clés
  getAllKeys() {
    return Object.keys(this.storage).filter(key => key.startsWith('processflow-'))
  }

  // Nettoyer toutes les données de l'application
  clearAll() {
    try {
      const keysToRemove = this.getAllKeys()
      keysToRemove.forEach(key => this.storage.removeItem(key))
      return true
    } catch (error) {
      console.error('Erreur lors du nettoyage:', error)
      return false
    }
  }

  // Obtenir la taille des données stockées
  getStorageSize() {
    try {
      let totalSize = 0
      const keys = this.getAllKeys()
      
      keys.forEach(key => {
        const item = this.storage.getItem(key)
        if (item) {
          totalSize += new Blob([item]).size
        }
      })
      
      return totalSize
    } catch (error) {
      console.error('Erreur lors du calcul de la taille:', error)
      return 0
    }
  }

  // Vérifier l'espace disponible
  checkStorageQuota() {
    try {
      const used = this.getStorageSize()
      const quota = 5 * 1024 * 1024 // 5MB (limite approximative)
      const available = quota - used
      
      return {
        used,
        available,
        quota,
        percentage: (used / quota) * 100
      }
    } catch (error) {
      console.error('Erreur lors de la vérification du quota:', error)
      return null
    }
  }
}

// Gestionnaire de cache avec expiration
export class CacheManager {
  constructor() {
    this.storage = new LocalStorageManager()
  }

  // Sauvegarder avec expiration
  saveWithExpiry(key, data, ttl = 24 * 60 * 60 * 1000) { // 24h par défaut
    const item = {
      data,
      timestamp: Date.now(),
      ttl
    }
    return this.storage.save(key, item)
  }

  // Charger avec vérification d'expiration
  loadWithExpiry(key, defaultValue = null) {
    const item = this.storage.load(key)
    
    if (!item) {
      return defaultValue
    }

    const now = Date.now()
    if (now - item.timestamp > item.ttl) {
      // Expiré, supprimer
      this.storage.remove(key)
      return defaultValue
    }

    return item.data
  }

  // Vérifier si un élément est expiré
  isExpired(key) {
    const item = this.storage.load(key)
    if (!item) return true
    
    const now = Date.now()
    return now - item.timestamp > item.ttl
  }

  // Nettoyer les éléments expirés
  cleanupExpired() {
    const keys = this.storage.getAllKeys()
    let cleanedCount = 0
    
    keys.forEach(key => {
      if (this.isExpired(key)) {
        this.storage.remove(key)
        cleanedCount++
      }
    })
    
    return cleanedCount
  }
}

// Gestionnaire de sauvegarde automatique
export class AutoSaveManager {
  constructor(storageManager, saveInterval = 30000) { // 30 secondes par défaut
    this.storage = storageManager
    this.saveInterval = saveInterval
    this.autoSaveTimer = null
    this.pendingData = null
    this.isEnabled = true
  }

  // Activer la sauvegarde automatique
  enable() {
    this.isEnabled = true
    this.startAutoSave()
  }

  // Désactiver la sauvegarde automatique
  disable() {
    this.isEnabled = false
    this.stopAutoSave()
  }

  // Démarrer la sauvegarde automatique
  startAutoSave() {
    if (!this.isEnabled) return
    
    this.stopAutoSave()
    this.autoSaveTimer = setInterval(() => {
      if (this.pendingData) {
        this.savePendingData()
      }
    }, this.saveInterval)
  }

  // Arrêter la sauvegarde automatique
  stopAutoSave() {
    if (this.autoSaveTimer) {
      clearInterval(this.autoSaveTimer)
      this.autoSaveTimer = null
    }
  }

  // Marquer des données pour sauvegarde
  markForSave(data) {
    this.pendingData = data
  }

  // Sauvegarder les données en attente
  savePendingData() {
    if (this.pendingData) {
      this.storage.save(STORAGE_KEYS.PHASES, this.pendingData)
      this.pendingData = null
    }
  }

  // Sauvegarde immédiate
  saveNow(data) {
    this.storage.save(STORAGE_KEYS.PHASES, data)
    this.pendingData = null
  }

  // Configurer l'intervalle de sauvegarde
  setSaveInterval(interval) {
    this.saveInterval = interval
    if (this.isEnabled) {
      this.startAutoSave()
    }
  }
}

// Instance par défaut
export const storageManager = new LocalStorageManager()
export const cacheManager = new CacheManager()
export const autoSaveManager = new AutoSaveManager(storageManager)

// Fonctions utilitaires
export const saveToStorage = (key, data) => storageManager.save(key, data)
export const loadFromStorage = (key, defaultValue = null) => storageManager.load(key, defaultValue)
export const removeFromStorage = (key) => storageManager.remove(key)
export const hasInStorage = (key) => storageManager.has(key)
export const clearStorage = () => storageManager.clearAll()
export const getStorageInfo = () => storageManager.checkStorageQuota() 