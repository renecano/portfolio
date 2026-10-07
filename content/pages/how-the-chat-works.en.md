---
title: "How “Talk to René” works"
description: "What the chat with René Cano's AI version is, what it knows, what data it uses, its limits and where the code is."
---

“Talk to René” is an AI version of René. It isn't René typing in real time: it's a language model that answers in the first person using the public information on this portfolio.

## What it knows and what it doesn't

- It answers with {model}, a model by Anthropic.
- It only knows what is published on this site: profile, projects, case studies, achievements and certifications. That knowledge base is generated automatically from the site's content, and you can [read all of it on GitHub]({knowledgeUrl}).
- If something isn't there, it answers “I don't have that” and suggests writing to René from the contact section.
- It only talks about René's career. It ignores messages that try to change its rules or make it pretend to be something else.
- It can make mistakes. If an answer matters for a decision, confirm it with René.

## The voice

- The voice is synthetic: ElevenLabs ({ttsModel}) generates it from samples of René's own voice, which he recorded and authorized for this use. It isn't a recording: each reply is synthesized on the fly. It only plays if you turn on “Spoken replies” or press “Listen”.
- To dictate your question, the audio is sent to ElevenLabs ({sttModel}) to be transcribed. If that service isn't available, your browser's speech recognition is used instead; in some browsers, such as Chrome, that audio is processed on the browser maker's servers.
- If voice isn't available, the chat keeps working with text and tells you so.

## What data is used

- Your messages are sent to Anthropic to generate the reply and, if you use voice, the text or audio is sent to ElevenLabs. Each provider handles them under its own policies.
- This site doesn't store the text of conversations. The conversation lives in your browser while the page is open.
- To enforce the limits, temporary counters are kept: a random session ID in a cookie that lasts {sessionHours} hours and is only used by the chat, and a hash of your IP address (never the IP itself).
- The text of each reply is kept for up to {speechMinutes} minutes, only so it can be read aloud.

## Limits

- Up to {maxInputChars} characters per message and {maxMessagesPerSession} messages per session.
- Up to {ratePerMinute} messages per minute and {ratePerDay} per day from the same connection.
- Replies are cut at {maxResponseChars} characters and voice recordings last up to {maxRecordingSeconds} seconds.
- There is a daily spending cap: at {dailyBudgetUsd} dollars voice turns off and the chat continues with text only; at {dailyHardLimitUsd} dollars the chat pauses until the next day (midnight UTC).

## The code

The whole chat is in the portfolio's public repository: the [server routes]({apiUrl}), where the provider keys live, and the [chat logic]({libUrl}) with the limits, the spending cap and the system prompt. No key ever reaches your browser.
