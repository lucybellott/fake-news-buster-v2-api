# Fake News Buster 2.0 — Product Specification

## Overview

An AI-powered information investigation tool that helps users evaluate news articles by extracting factual claims, retrieving evidence and providing transparent, source-backed explanations.

## Problem

Online information can be misleading, inaccurate or incomplete. Verifying claims manually requires time and research across multiple sources.

## Goal

Make information verification accessible and transparent, encouraging critical thinking rather than telling users what to believe.

## MVP Features

- Accept pasted article text.
- Extract independently verifiable factual claims.
- Associate each claim with its original sentence.
- Retrieve relevant external evidence.
- Evaluate individual claims against available evidence.
- Provide explanations and verifiable source citations.
- Acknowledge when there is insufficient evidence.

## Future Features

- Interactive article highlights.
- Guess-first verification challenges.
- Article URL analysis.
- Screenshot analysis.
- Native iOS share extension.
- Saved analysis history. An on-device version is built in the iOS app. A server-side version needs accounts and a database.
- User accounts and a server-side database, so history follows people across devices.
- Source-origin tracking.
- Multilingual analysis.
- Story monitoring and notifications.
- React web application.

## Technical Stack

- iOS: Swift, SwiftUI, MVVM, async/await, URLSession, SwiftData for on-device history.
- Backend: Node.js, Express, TypeScript.
- AI: Gemini initially, with a swappable provider architecture.
- Design: Figma and MCP-powered AI agents.
- Version control: Separate GitHub repositories for each client and the backend.

## Engineering Principles

- Keep API keys exclusively on the backend.
- Validate incoming requests and AI-generated responses.
- Never fabricate evidence or citations.
- Separate networking, business logic and presentation.
- Control API usage and costs.
- Measure accuracy using a labeled evaluation dataset.
- Prioritize accessibility and maintainability.

## MVP Non-Goals

- Authentication (for the MVP).
- Persistent server-side database (for the MVP).
- Political bias scoring.
- Web client.
- Complex infrastructure.

## First Development Milestone

- Initialize the local backend.
- Create a basic SwiftUI application.
- Establish communication between the app and backend.
- Integrate the Gemini API.
- Submit article text and display extracted factual claims.

## Success Criteria

Users can submit an article and receive understandable, evidence-backed claim assessments with traceable sources and clearly communicated uncertainty.