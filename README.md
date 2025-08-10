# DataPathCoach — Ready-to-push Git repo (Expo + Firebase + Functions)

**What this archive contains**
- `app/` — Expo React Native app source (App.js + src/)
- `functions/` — Firebase Cloud Function proxy to call OpenAI (secure)
- `.gitignore`
- `README.md` (this file)

**Important**
- I *cannot* create a GitHub repo on your account without credentials. This archive is a complete repo you can push to GitHub yourself.
- The in-app assistant is configured to call the OpenAI model **gpt-5** by default. Set OPENAI_MODEL if you want another variant.

## Quick start (local)
1. Install prerequisites:
   - Node.js 18+
   - npm or yarn
   - Expo CLI (`npm install -g expo-cli`) or use `npx expo`
   - Firebase CLI (`npm install -g firebase-tools`)
2. Extract the zip and `cd` into the folder:
   ```bash
   cd datapathcoach_repo
   ```
3. Install root dependencies and app deps:
   ```bash
   cd app
   npm install
   ```
4. Create a Firebase project, enable Firestore and Auth, and set a Functions environment variable:
   ```bash
   firebase login
   firebase init functions
   firebase functions:config:set openai.key="YOUR_OPENAI_KEY"
   ```
5. Deploy functions (optional, for chat):
   ```bash
   cd functions
   npm install
   firebase deploy --only functions
   ```
6. Fill `app/firebase/firebaseConfig.example.js` with your Firebase config and rename to `firebaseConfig.js`.
7. Run the Expo app:
   ```bash
   cd ../app
   npx expo start
   ```

## To create a GitHub repo and push
```bash
git init
git add .
git commit -m "Initial DataPathCoach"
# create a repo on GitHub (manually via UI) and then:
git remote add origin https://github.com/<your-username>/<repo-name>.git
git branch -M main
git push -u origin main
```

## Notes about using GPT-5 in the app
- The Cloud Function `functions/index.js` reads the OpenAI key from Firebase Functions config and will call model `gpt-5` by default.
- Using `gpt-5` can be more expensive than smaller variants—monitor usage and costs.

-- End of README
