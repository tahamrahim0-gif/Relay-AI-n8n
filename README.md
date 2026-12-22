# Relay AI · Telegram assistant for n8n

Relay accepts Telegram text messages, generates a reply with Google Gemini and returns it to the originating chat. Conversation memory is keyed by chat, topic and sender. Two people in the same group can ask follow-up questions without sharing the same memory window. Replies in a group are still visible to the group.

[Workflow JSON](relay.json) · [Local demo](demo.cjs) · [Dockerfile](Dockerfile)

## Local preview

| Sample message and response | Automated checks |
| --- | --- |
| ![Local message preview with a sample stack explanation](docs/screenshots/preview.png) | ![Nine passing message handling tests](docs/screenshots/checks.png) |

These screenshots come from a local run of the workflow’s **Prepare text** and **Prepare reply** code. The demo uses a fixed model response and simulated Telegram input. It does not connect to either service.

Run `node demo.cjs` from the project folder and open the generated `demo.html`. No packages or credentials are needed. The script executes JavaScript from the local workflow file, so review any changes to that file before running it.

## How messages flow

```mermaid
flowchart LR
    T[Telegram Trigger] --> I[Prepare text] --> A[AI Agent] --> O[Prepare reply] --> S[Send message]
    G[Gemini] -.-> A
    M[Simple Memory] -.-> A
```

- **Prepare text** trims incoming text and skips blank messages, media-only updates and bot senders.
- **AI Agent** requests concise answers in the sender’s language. Simple Memory uses a context window of six interactions.
- **Prepare reply** escapes HTML, handles empty output and splits long answers into smaller Telegram messages.

## Set up in n8n

1. Download [relay.json](relay.json) using GitHub’s download button. Import the file into your n8n instance. The workflow starts inactive.
2. Connect the same Telegram bot credential to **Telegram Trigger** and **Send a text message**. Use a separate test bot if another workflow already uses your production bot.
3. Connect your Google Gemini credential to **Google Gemini Chat Model** and select a model available to your account.
4. Check the public HTTPS webhook address for your n8n instance. The existing Dockerfile uses port 10000 and the original Render hostname. Override `WEBHOOK_URL` with your own HTTPS base URL when deploying elsewhere.
5. Test a private conversation and a follow-up question. Check the execution output before activating the workflow.

The Dockerfile starts n8n. It does not automatically import the workflow or configure credentials. Store tokens in n8n and keep the instance data persistent. Incoming text is sent to Gemini, so avoid sharing sensitive information. The workflow has no sender allowlist. Restrict access before sharing the bot if you need to control usage.
