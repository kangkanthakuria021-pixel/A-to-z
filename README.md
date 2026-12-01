# Besti AI Assistant

## GitHub structure
- package.json
- server.js
- public/index.html

## Deploy on Render
1. Create a new **Web Service** and connect this GitHub repository.
2. Build command: `npm install`
3. Start command: `npm start`
4. In Render → Environment, add:
   - Key: `GEMINI_API_KEY`
   - Value: your private Gemini API key
5. Save and deploy.

Do not put your Gemini API key in `index.html` or commit it to GitHub.
