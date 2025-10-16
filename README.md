# Backend E-commerce BCC

Backend Node.js avec NestJS et TypeScript pour la gestion d'un e-commerce, utilisant Prisma comme ORM et PostgreSQL comme base de données.

## 🚀 Fonctionnalités

- **Authentification JWT** avec refresh tokens
- **Gestion des administrateurs** avec rôles (SUPER_ADMIN, MANAGER, EDITOR)
- **CRUD Articles** avec gestion des catégories
- **Gestion du stock** avec mouvements et alertes
- **Système de commandes** avec clients temporaires
- **Facturation** avec calcul automatique de la TVA
- **Documentation API** avec Swagger
- **Sécurité** avec guards et validation

## 🛠️ Technologies

- **NestJS** - Framework Node.js
- **TypeScript** - Langage de programmation
- **Prisma** - ORM pour la base de données
- **PostgreSQL** - Base de données
- **JWT** - Authentification
- **Swagger** - Documentation API
- **bcrypt** - Hachage des mots de passe
- **class-validator** - Validation des données

## 📋 Prérequis

- Node.js (version 18 ou supérieure)
- PostgreSQL (version 12 ou supérieure)
- npm ou yarn

## 🔧 Installation

1. **Cloner le projet**
```bash
git clone <repository-url>
cd server-node-bcc
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configurer la base de données**
```bash
# Créer un fichier .env basé sur env.example
cp env.example .env

# Modifier les variables d'environnement dans .env
DATABASE_URL="postgresql://username:password@localhost:5432/database_name"
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-here"
```

4. **Générer le client Prisma**
```bash
npm run prisma:generate
```

5. **Exécuter les migrations**
```bash
npm run prisma:migrate
```

6. **Démarrer l'application**
```bash
# Développement
npm run start:dev

# Production
npm run start:prod
```

## 📚 Documentation API

Une fois l'application démarrée, la documentation Swagger est disponible à :
- **URL** : `http://localhost:3000/api/docs`
- **Interface interactive** pour tester les endpoints

## 🔐 Authentification

### Inscription d'un administrateur
```bash
POST /auth/register
{
  "nom": "John Doe",
  "email": "admin@example.com",
  "password": "password123",
  "telephone": "+221 77 123 45 67",
  "role": "MANAGER"
}
```

### Connexion
```bash
POST /auth/login
{
  "email": "admin@example.com",
  "password": "password123"
}
```

### Utilisation des tokens
```bash
# Ajouter le token dans les headers
Authorization: Bearer <access_token>
```

## 🏗️ Architecture

```
src/
├── auth/                 # Authentification et autorisation
│   ├── dto/             # Data Transfer Objects
│   ├── guards/           # Guards de sécurité
│   ├── strategies/       # Stratégies d'authentification
│   └── decorators/       # Décorateurs personnalisés
├── admin/                # Gestion des administrateurs
├── article/              # Gestion des articles
├── categorie/            # Gestion des catégories
├── stock/                # Gestion du stock
├── commande/             # Gestion des commandes
├── facture/              # Gestion des factures
├── prisma/               # Configuration Prisma
└── main.ts              # Point d'entrée de l'application
```

## 🔒 Sécurité

- **JWT** avec access tokens (15min) et refresh tokens (7 jours)
- **Hachage des mots de passe** avec bcrypt
- **Guards de rôles** pour l'autorisation
- **Validation des données** avec class-validator
- **Rate limiting** avec Throttler
- **Helmet** pour la sécurité des headers

## 📊 Modèles de données

### Admin
- Gestion des administrateurs avec rôles
- Authentification et autorisation
- Refresh tokens pour la sécurité

### Article
- Articles avec prix, descriptions, images
- États (DISPONIBLE, EN_RUPTURE, DESACTIVE)
- Liaison avec les catégories

### Categorie
- Catégories hiérarchiques (parent/enfant)
- Slug automatique
- Ordre d'affichage

### Stock
- Mouvements de stock (ENTREE, SORTIE, AJUSTEMENT)
- Calcul automatique du stock disponible
- Alertes de stock faible

### Commande
- Commandes avec clients temporaires
- Lignes de commande détaillées
- Statuts (EN_ATTENTE, VALIDEE, ANNULEE, LIVREE)

### Facture
- Facturation automatique des commandes validées
- Calcul de la TVA
- Statuts (EN_ATTENTE, PAYEE, ANNULEE)

## 🚀 Scripts disponibles

```bash
# Développement
npm run start:dev

# Production
npm run start:prod

# Build
npm run build

# Tests
npm run test

# Linting
npm run lint

# Prisma
npm run prisma:generate    # Générer le client Prisma
npm run prisma:migrate     # Exécuter les migrations
npm run prisma:studio     # Interface Prisma Studio
```

## 🔄 Workflow de développement

1. **Créer une branche** pour la nouvelle fonctionnalité
2. **Développer** la fonctionnalité
3. **Tester** avec les tests unitaires
4. **Valider** avec la documentation Swagger
5. **Créer une pull request**

## 📝 Variables d'environnement

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/database_name"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-here"
JWT_REFRESH_EXPIRES_IN="7d"

# Application
PORT=3000
NODE_ENV=development

# Security
BCRYPT_ROUNDS=12
```

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 🆘 Support

Pour toute question ou problème, veuillez ouvrir une issue sur le repository GitHub.

---

**Développé avec ❤️ en utilisant NestJS et TypeScript**
