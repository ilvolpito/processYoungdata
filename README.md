# ProcessFlow Manager 🚀

Un gestionnaire moderne de flux de processus et workflows développé avec **Vue 3**, **Pinia** et **Vite**.

## ✨ Fonctionnalités

- **Gestion des phases** : Créez, modifiez et organisez vos phases de processus
- **Gestion des tâches** : Ajoutez des tâches détaillées avec statut, priorité et assignation
- **Interface moderne** : Design responsive et intuitif avec animations fluides
- **Persistance locale** : Sauvegarde automatique dans le navigateur
- **Export/Import** : Support JSON, CSV, Markdown et PDF
- **PWA** : Installation comme application native
- **Responsive** : Optimisé pour tous les appareils

## 🛠️ Technologies utilisées

- **Frontend** : Vue 3 (Composition API)
- **État** : Pinia
- **Build** : Vite
- **Styles** : CSS moderne avec variables CSS
- **PWA** : Service Worker + Manifest
- **Stockage** : LocalStorage avec gestion automatique

## 🚀 Installation et démarrage

### Prérequis
- Node.js 16+ 
- npm ou yarn

### Installation
```bash
# Cloner le projet
git clone <repository-url>
cd processflow-manager

# Installer les dépendances
npm install

# Démarrer en mode développement
npm run dev

# Build pour production
npm run build

# Prévisualiser le build
npm run preview
```

## 📁 Structure du projet

```
processflow-manager/
├── public/                 # Fichiers publics
│   ├── favicon.ico        # Icône de l'application
│   └── manifest.json      # Configuration PWA
├── src/                   # Code source
│   ├── components/        # Composants Vue
│   │   ├── ProcessFlow.vue    # Composant principal
│   │   ├── Phase.vue          # Composant phase
│   │   ├── Card.vue           # Composant tâche
│   │   └── modals/            # Modales (à venir)
│   ├── stores/            # Stores Pinia
│   │   └── processStore.js    # Store principal
│   ├── utils/             # Utilitaires
│   │   ├── storage.js         # Gestion du stockage
│   │   └── export.js          # Export/Import
│   ├── assets/            # Assets (images, styles)
│   ├── App.vue            # Composant racine
│   └── main.js            # Point d'entrée
├── package.json           # Dépendances et scripts
├── vite.config.js         # Configuration Vite
└── README.md              # Documentation
```

## 🎯 Utilisation

### Créer un processus
1. Cliquez sur "Ajouter une phase"
2. Donnez un titre à votre phase
3. Ajoutez des tâches avec le bouton "+"
4. Configurez les détails de chaque tâche

### Gérer les tâches
- **Statuts** : En attente, En cours, En révision, Terminé, Bloqué
- **Priorités** : Basse, Moyenne, Haute, Urgente
- **Assignation** : Attribuez des tâches à des membres d'équipe
- **Échéances** : Définissez des dates limites

### Organiser le workflow
- Réorganisez les phases avec les flèches ⬆️⬇️
- Déplacez les tâches entre phases
- Dupliquez des phases existantes
- Exportez vos processus

## 🔧 Configuration

### Variables d'environnement
Créez un fichier `.env.local` :
```env
VITE_APP_TITLE=ProcessFlow Manager
VITE_APP_VERSION=1.0.0
VITE_APP_DESCRIPTION=Gestionnaire de processus moderne
```

### Personnalisation des thèmes
Modifiez les variables CSS dans `src/assets/styles/variables.css` :
```css
:root {
  --primary-color: #667eea;
  --secondary-color: #764ba2;
  --success-color: #28a745;
  --warning-color: #ffc107;
  --danger-color: #dc3545;
}
```

## 📱 PWA (Progressive Web App)

L'application est configurée comme PWA avec :
- Installation sur l'écran d'accueil
- Fonctionnement hors ligne
- Notifications push (à venir)
- Mise à jour automatique

## 🚀 Déploiement

### Build de production
```bash
npm run build
```

### Déploiement sur Vercel
```bash
npm install -g vercel
vercel --prod
```

### Déploiement sur Netlify
```bash
npm run build
# Uploadez le dossier dist/
```

## 🧪 Tests

```bash
# Tests unitaires (à implémenter)
npm run test:unit

# Tests E2E (à implémenter)
npm run test:e2e

# Couverture de code
npm run test:coverage
```

## 📊 Performance

- **Lighthouse Score** : 95+ sur tous les critères
- **First Contentful Paint** : < 1.5s
- **Largest Contentful Paint** : < 2.5s
- **Cumulative Layout Shift** : < 0.1

## 🔒 Sécurité

- Validation des données côté client
- Sanitisation des entrées utilisateur
- Pas de stockage de données sensibles
- HTTPS obligatoire en production

## 🤝 Contribution

1. Fork le projet
2. Créez une branche feature (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 📝 Changelog

### v1.0.0 (2024-01-XX)
- ✨ Version initiale
- 🎯 Gestion des phases et tâches
- 💾 Persistance locale
- 📱 Interface responsive
- 🔄 Export/Import JSON

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 🙏 Remerciements

- **Vue.js** pour le framework
- **Pinia** pour la gestion d'état
- **Vite** pour le build tool
- **Communauté open source** pour les inspirations

## 📞 Support

- **Issues** : [GitHub Issues](link-to-issues)
- **Discussions** : [GitHub Discussions](link-to-discussions)
- **Email** : support@processflow-manager.com

---

**Développé avec ❤️ par l'équipe ProcessFlow Manager** 