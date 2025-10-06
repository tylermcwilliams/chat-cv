# AI Chatbot Portfolio

My portfolio website where the entire interface is a conversational AI chatbot. Instead of clicking through pages, visitors can just ask questions and discover my work through conversation.

> **Want to use this for your own portfolio?** Fork this repo and replace my data with yours. Instructions below.

## Stack

- **Next.js 14+** (App Router)
- **Groq API** (free tier, Llama 3.3 70B)
- **Tailwind CSS**
- **TypeScript**

## Run It Locally

```bash
git clone https://github.com/tylermcwilliams/chat-cv
cd chat-cv
npm install
```

Add a `.env.local` file with your Groq API key (get one free at [console.groq.com](https://console.groq.com)):

```bash
GROQ_API_KEY=your_key_here
```

Then:

```bash
npm run dev
```

## Fork It For Your Own Portfolio

### 1. Fork this repo

### 2. Replace my data with yours

Edit these files:

- `config/cv.json` - Your resume (uses [JSON Resume](https://jsonresume.org) format)
- `config/personality.json` - Your bot's tone and style

### 3. Add your Groq API key

Create `.env.local` with your API key from [console.groq.com](https://console.groq.com)

### 4. Deploy

Push to GitHub and deploy to [Vercel](https://vercel.com). Don't forget to add `GROQ_API_KEY` in your Vercel environment variables.

### 5. (Optional) Enable Rate Limiting

Add `REDIS_URL` to your environment variables.

Limits users to 10 messages per 5 minutes. Without it, the bot works fine but unlimited.

## Customize

### Your Resume Data

`config/cv.json` follows the [JSON Resume](https://jsonresume.org/schema/) standard. Fill in:
- **basics** - Name, role, contact info, summary
- **work** - Job history (include GitHub URLs!)
- **education** - Schools and degrees
- **skills** - Tech stack organized by category
- **projects** - Side projects and highlights
- **languages** - Spoken languages

### Bot Personality

`config/personality.json` controls how the bot responds:
- **tone** - Professional? Casual? Enthusiastic?
- **style** - Concise or detailed?
- **traits** - Personality characteristics
- **responseGuidelines** - Behavior rules
- **greetingMessage** - First message visitors see

### Add More Data

Drop any `.json` file in `config/` and it automatically gets included:

```bash
config/
├── cv.json              # Your resume
├── personality.json     # Bot behavior
├── publications.json    # Research papers (optional)
├── talks.json           # Conference talks (optional)
└── certifications.json  # Certs (optional)
```

The bot dynamically reads everything. **No code changes needed.**

## How It Works

1. **All configs are read** - The prompt builder scans `config/` for any `.json` files
2. **Converted to YAML** - Configs are transformed into clean, readable YAML
3. **Fed to the LLM** - Groq's Llama 3.3 70B gets your entire portfolio as context
4. **Streams responses** - Answers appear word-by-word like ChatGPT

The beauty? Add any data structure you want. The LLM figures it out.

## Features

✅ Fully responsive (mobile-first design)  
✅ Streaming responses  
✅ Dark mode (auto-detects system preference)  
✅ Zero config for new data types  
✅ Type-safe TypeScript  
✅ Lightning fast (Groq API is insanely quick)  
✅ Rate limiting (optional, protects against abuse)

## Why I Built This

**Memorable** - Way more engaging than a static page  
**Efficient** - Visitors get exactly the info they want  
**Shows My Skills** - Demonstrates AI/LLM integration in practice  
**Easy to Maintain** - I just update JSON files, not code  
**Forkable** - Designed so others can use it too

## License

MIT - Fork it, use it, make it yours!

---

Made by [Tyler McWilliams](https://github.com/tylermcwilliams) • Built with Next.js & Groq
