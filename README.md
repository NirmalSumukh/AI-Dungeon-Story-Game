# <span style="color:#6ab7ff; font-family:'Roboto Mono', monospace;">AI Story Dungeon</span>

<div style="background-color:#1a1a2e; padding:20px; border-radius:10px; font-family:'Roboto Mono', monospace; color:#cfd8dc;">
  <p>A cutting-edge, interactive dungeon crawler game platform built with <b>Node.js</b>, <b>Express</b>, and powered by <b>AI-driven</b> narrative generation. Explore procedurally created dungeons where every choice influences a unique story, and combat and inventory are governed by deterministic rules ensuring a balanced yet dynamic adventure.</p>
</div>

---

## <span style="color:#6ab7ff;">🌟 Features</span>

<ul style="font-family:'Roboto Mono', monospace; font-size:14px; color:#eceff1;">
  <li><b>AI-Powered Narrative Engine:</b> Generates immersive scenes using AI with strict JSON output.</li>
  <li><b>Robust Authentication:</b> JWT & session auth with bcrypt password hashing.</li>
  <li><b>Persistent MongoDB Storage:</b> Player states, dungeon map, and items stored reliably.</li>
  <li><b>Modular Architecture:</b> MVC pattern with controllers, services, models, routes, and middleware.</li>
  <li><b>Dark-Themed UI:</b> Sleek console style built with EJS and Roboto Mono font.</li>
  <li><b>Deterministic Combat & Inventory:</b> Balanced gameplay with AI-driven storytelling.</li>
</ul>

---

## <span style="color:#6ab7ff;">🚀 Installation & Setup</span>

```
# Clone the repo
git clone https://github.com/yourusername/ai-story-dungeon.git
cd ai-story-dungeon/backend

# Install dependencies
npm install

# Setup environment variables
# Create a .env file with these keys:
# NODE_ENV=development
# PORT=5000
# MONGOURI=mongodb://localhost:27017/aistorydungeon
# JWTSECRET=your_jwt_secret_here
# SESSIONSECRET=your_session_secret_here
# OPENAIAPIKEY=your_openai_api_key_here
```

---

## <span style="color:#6ab7ff;">⚙️ Running the App</span>

```
npm run dev          # For development with nodemon
npm start            # For production
```

- Visit <a href="http://localhost:5000" style="color:#4dd9e1;">http://localhost:5000</a> to start playing.

---

## <span style="color:#6ab7ff;">📦 Project Structure</span>

```
ai-story-dungeon/
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── middleware/
│   ├── views/
│   ├── public/
│   ├── config/
│   ├── app.js
│   ├── server.js
│   └── .env
├── README.md
└── package.json
```

---

## <span style="color:#6ab7ff;">🤖 AI Integration</span>

- Game states are summarized and sent as prompts to OpenAI's API with strict formatting.
- Responses include detailed scene descriptions and available player actions.
- Backend enforces gameplay logic like combat and inventory effects to maintain balance.
- Supports seamless, replayable storytelling.

---

## <span style="color:#6ab7ff;">🔐 Security & Best Practices</span>

- Secrets are never committed; use environment variables.
- Secure authentication with JWT, bcrypt, helmet for headers, and secure sessions.
- Input validation via express-validator.
- Central error handler to prevent sensitive info leaks.

---

## <span style="color:#6ab7ff;">🎮 Gameplay Highlights</span>

- Explore a dungeon one room at a time with unique AI-generated narrative.
- Choose your path through presented actions.
- Combat mechanics simulate fair, probabilistic battles.
- Inventory management affects outcomes and survival.

---

## <span style="color:#6ab7ff;">🤝 Contributing</span>

- Fork, branch, and open pull requests with tests.
- Keep prompts modular and clean.
- Collaborate to enhance AI storytelling, gameplay, and UI.

---

## <span style="color:#6ab7ff;">📄 License</span>

This project is licensed under the MIT License.

---

<p style="font-family:'Roboto Mono', monospace; font-size:12px; text-align:center; margin-top:40px; color:#607d8b;">
© 2025 AI Story Dungeon — Crafted with Node.js, Express, MongoDB, and AI innovation.
</p>
```

You can save above content as `README.md` on your local machine and upload to your repo. Let me know if you want me to prepare and send you the actual `.md` file to download.
