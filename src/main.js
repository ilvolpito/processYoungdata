import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

// Import Supabase pour vérifier la connexion au démarrage
import { supabaseAPI } from './supabase.js'

// Créer l'application Vue
const app = createApp(App)

// Configuration globale pour le développement
if (import.meta.env.DEV) {
  console.log('🚀 ProcessFlow Manager - Mode développement')
  console.log('📱 Application Vue 3 + Composition API + Vite')
  
  // Tester la connexion Supabase en mode dev
  supabaseAPI.getPhases()
    .then(() => {
      console.log('✅ Connexion Supabase OK au démarrage')
    })
    .catch((error) => {
      console.warn('⚠️ Connexion Supabase échouée, mode local activé:', error.message)
    })
}

// Monter l'application
app.mount('#app')

// Log de démarrage
console.log('🎯 ProcessFlow Manager démarré')
console.log('🔗 Supabase URL:', import.meta.env.DEV ? 'https://lukhunovzxkwhkptoffp.supabase.co' : '[PRODUCTION]')