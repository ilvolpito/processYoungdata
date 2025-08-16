# Assets

Ce dossier contient tous les assets de l'application ProcessFlow Manager.

## Structure des dossiers

```
assets/
├── images/          # Images et icônes
├── styles/          # Fichiers CSS/SCSS
├── fonts/           # Polices personnalisées
├── icons/           # Icônes SVG
└── data/            # Données statiques
```

## Images

### Formats supportés
- **PNG** : Pour les images avec transparence
- **JPG/JPEG** : Pour les photos et images complexes
- **SVG** : Pour les icônes et graphiques vectoriels
- **WebP** : Pour les images optimisées (avec fallback)

### Tailles recommandées
- **Favicon** : 32x32, 16x16
- **Icônes d'application** : 192x192, 512x512
- **Images de contenu** : Optimisées pour le web (max 1200px)
- **Bannières** : 1200x630 (ratio 1.91:1)

### Optimisation
- Compressez toutes les images
- Utilisez des formats modernes (WebP)
- Implémentez le lazy loading
- Fournissez des alternatives pour l'accessibilité

## Styles

### Structure CSS
```css
/* Variables globales */
:root {
  --primary-color: #667eea;
  --secondary-color: #764ba2;
  --success-color: #28a745;
  --warning-color: #ffc107;
  --danger-color: #dc3545;
  
  --text-primary: #495057;
  --text-secondary: #6c757d;
  --text-muted: #adb5bd;
  
  --bg-primary: #ffffff;
  --bg-secondary: #f8f9fa;
  --bg-tertiary: #e9ecef;
  
  --border-color: #dee2e6;
  --border-radius: 8px;
  --shadow: 0 2px 20px rgba(0,0,0,0.08);
}

/* Composants */
.component {
  /* Styles spécifiques */
}

/* Responsive */
@media (max-width: 768px) {
  .component {
    /* Styles mobile */
  }
}
```

### Bonnes pratiques
1. **Variables CSS** : Utilisez des variables pour la cohérence
2. **BEM** : Suivez la méthodologie BEM pour les classes
3. **Mobile-first** : Commencez par le mobile
4. **Performance** : Évitez les sélecteurs trop spécifiques
5. **Accessibilité** : Respectez les contrastes et tailles

## Polices

### Polices système recommandées
```css
font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
```

### Polices personnalisées
Si vous ajoutez des polices personnalisées :

```css
@font-face {
  font-family: 'CustomFont';
  src: url('./fonts/CustomFont.woff2') format('woff2'),
       url('./fonts/CustomFont.woff') format('woff');
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}
```

## Icônes

### Système d'icônes
- **Emojis** : Pour les icônes simples (✅, ❌, 📋)
- **SVG** : Pour les icônes personnalisées
- **Icon fonts** : Pour les icônes complexes (à éviter)

### Utilisation des emojis
```vue
<template>
  <span class="icon">📋</span>
  <span class="icon">⏱️</span>
  <span class="icon">👤</span>
</template>
```

### Icônes SVG
```vue
<template>
  <svg class="icon" viewBox="0 0 24 24">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
  </svg>
</template>
```

## Données statiques

### Configuration
```javascript
// config.js
export const APP_CONFIG = {
  name: 'ProcessFlow Manager',
  version: '1.0.0',
  description: 'Gestionnaire de processus moderne',
  features: ['phases', 'tasks', 'export', 'import']
}
```

### Traductions
```javascript
// locales/fr.js
export const fr = {
  common: {
    save: 'Sauvegarder',
    cancel: 'Annuler',
    delete: 'Supprimer',
    edit: 'Modifier'
  },
  phases: {
    title: 'Phases',
    new: 'Nouvelle phase',
    edit: 'Modifier la phase'
  }
}
```

## Optimisation

### Images
- Utilisez des outils comme ImageOptim ou TinyPNG
- Implémentez le lazy loading
- Fournissez des images responsive

### CSS
- Minifiez en production
- Utilisez la compression gzip
- Évitez les règles CSS inutilisées

### JavaScript
- Tree-shaking pour éliminer le code mort
- Code splitting pour les routes
- Lazy loading des composants

## Gestion des assets

### Import dans Vue
```vue
<script setup>
import logo from '@/assets/images/logo.svg'
import styles from '@/assets/styles/main.css'
</script>
```

### Import dans JavaScript
```javascript
import config from '@/assets/config.js'
import { fr } from '@/assets/locales/fr.js'
```

### Import dans CSS
```css
@import url('./variables.css');
@import url('./components.css');
```

## Déploiement

### Build
Les assets sont automatiquement optimisés lors du build :
- Images compressées
- CSS minifié
- JavaScript bundle et minifié
- Hash des noms de fichiers pour le cache

### CDN
Pour la production, considérez l'utilisation d'un CDN :
- Meilleure performance
- Réduction de la charge serveur
- Cache global

## Maintenance

### Nettoyage
- Supprimez les assets inutilisés
- Mettez à jour les dépendances
- Vérifiez la qualité des images

### Monitoring
- Surveillez la taille des bundles
- Vérifiez les performances
- Testez l'accessibilité 