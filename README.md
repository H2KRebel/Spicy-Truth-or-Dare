# Consent & Chaos

18+ Truth or Dare Discord bot. NSFW channels only, consent on join, intensity caps, turn-based gameplay with skip and reroll.

**Consent first. Chaos second.**

## Features

- Turn-based multiplayer sessions with button UI
- Intensity levels: Soft, Spicy, Explicit (server-capped by admins)
- NSFW channel gate + explicit 18+ join consent
- Skip and reroll per turn
- Built-in prompt packs (36 prompts)

## Requirements

- Node.js 20+
- A Discord application with a bot token

## Quick start

1. Clone the repo:

```bash
git clone https://github.com/H2KRebel/Spicy-Truth-or-Dare.git
cd Spicy-Truth-or-Dare
```

2. Install dependencies:

```bash
npm install
```

3. Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

```env
DISCORD_TOKEN=your_bot_token
DISCORD_CLIENT_ID=your_application_id
DISCORD_GUILD_ID=your_test_server_id
```

4. Deploy slash commands and start the bot:

```bash
npm run deploy-commands
npm run dev
```

## Discord Developer Portal setup

1. Create an application at [discord.com/developers/applications](https://discord.com/developers/applications)
2. **Bot** → copy token → `DISCORD_TOKEN`
3. **General Information** → copy Application ID → `DISCORD_CLIENT_ID`
4. Leave all **Privileged Gateway Intents** disabled
5. **OAuth2 → URL Generator** → scopes: `bot`, `applications.commands`
6. Bot permissions: Send Messages, Embed Links, Use Slash Commands
7. Invite the bot to your test server before running `deploy-commands` with a guild ID

## Commands

| Command | Who | Description |
|---------|-----|-------------|
| `/setup enable` | Admin | Enable the bot in this server |
| `/setup disable` | Admin | Disable the bot |
| `/setup intensity` | Admin | Set max intensity cap |
| `/setup status` | Admin | Show server settings |
| `/tod start` | Players | Open a lobby in an NSFW channel |
| `/tod intensity` | Host | Change session intensity |
| `/tod end` | Host | End the session |
| `/ping` | Anyone | Health check |

## How to play

1. Admin runs `/setup enable`
2. In an **age-restricted (NSFW)** channel, run `/tod start`
3. Players click **I am 18+ — Join**
4. Host clicks **Start game** (minimum 2 players)
5. Current player picks **Truth** or **Dare**, then **Done**, **Skip**, or **Reroll**

## Project structure

```
src/
  commands/       Slash command handlers
  components/     Button interaction handlers
  game/           Session engine, prompts, store
  packs/          JSON prompt packs (soft / spicy / explicit)
  safety/         NSFW and consent gates
  ui/             Embeds and button layouts
```

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start bot with hot reload |
| `npm run build` | Compile TypeScript |
| `npm start` | Run compiled bot |
| `npm run deploy-commands` | Register slash commands with Discord |
| `npm run typecheck` | Type-check without emitting |

## Notes

- Sessions and server settings are stored **in memory** and reset when the bot restarts
- Never commit your `.env` file or bot token

## License

MIT — see [LICENSE](LICENSE)
