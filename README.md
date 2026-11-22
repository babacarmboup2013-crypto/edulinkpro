# EduLink Pro

Site déployé sur GitHub Pages.

## Déploiement

1. `npm install`
2. `npm run build`
3. `git add .`
4. `git commit -m "Deploy site"`
5. `git push origin main`

## GitHub Pages

- Branche de publication : `gh-pages`
- Fichier de workflow : `.github/workflows/deploy.yml`

## Configuration GitHub

- Assure-toi que GitHub Pages est activé sur la branche `gh-pages`.
- Si le repo est https://<username>.github.io/JSX1, l'URL finale sera https://<username>.github.io/JSX1/.

## Agent IA (Chester)

L’assistant est intégré partout (widget flottant) et dans la rubrique **Visite Guidée**. La clé du fournisseur reste côté serveur.

1. Déployer la fonction :
   ```bash
   supabase functions deploy ai-agent
   ```
2. Définir les secrets Supabase (exemple OpenAI, compatible avec tout fournisseur OpenAI-like) :
   ```bash
   supabase secrets set AI_API_KEY=sk-xxxx
   supabase secrets set AI_API_URL=https://api.openai.com/v1/chat/completions
   supabase secrets set AI_MODEL=gpt-4o-mini
   ```
3. (Optionnel) `AI_SYSTEM_EXTRA` permet d’ajouter des consignes métier.

Sans ces secrets, l’agent fonctionne automatiquement en **mode local** (base de connaissances intégrée) : aucune erreur bloquante pour l’utilisateur.

