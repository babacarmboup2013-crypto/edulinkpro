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

Sans ces secrets, l’agent fonctionne automatiquement en **mode hors ligne** (base de connaissances intégrée) : aucune erreur bloquante pour l’utilisateur.

### Agent installé sur ton bureau

Un site hébergé ne peut pas joindre `localhost` : il faut soit lancer l’application en local, soit exposer ton agent avec un tunnel (Cloudflared / ngrok) puis renseigner l’URL publique dans l’Edge Function.

**Mode développement local :**

1. Lance ton agent, par exemple Ollama sur le port `11434` ou LM Studio sur `1234`.
2. Crée un fichier `.env.local` (ignoré par Git) :

   ```env
   # Ollama
   LOCAL_AI_TARGET=http://127.0.0.1:11434
   VITE_AI_DIRECT_URL=/local-ai/api/chat
   VITE_AI_MODEL=llama3

   # Ou LM Studio (décommenter et commenter Ollama)
   # LOCAL_AI_TARGET=http://127.0.0.1:1234
   # VITE_AI_DIRECT_URL=/local-ai/v1/chat/completions
   # VITE_AI_MODEL=local-model
   ```

3. `npm run dev`

Le proxy Vite `/local-ai` évite les erreurs CORS. Chester utilisera directement ton agent ; si ton agent ne répond pas, il retombe automatiquement sur la base de connaissances intégrée.

> Ne mets jamais une clé API privée dans `VITE_*` pour une version déployée. Ces variables sont incluses dans le bundle navigateur. Pour la production, passe par les secrets Supabase décrits plus haut.

