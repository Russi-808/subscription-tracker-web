# Subscription Tracker — Web Client

A lightweight React + TypeScript frontend built as a minimal UI wrapper to demonstrate and test the Subscription Tracker API.

## Features

• Authentication: User registration and login with JWT token persistence.
• Dashboard & Analytics: Monthly and yearly expense totals converted to the user's base currency (USD, EUR, RUB).
• Plan & Currency Settings: Live switching between FREE (3 active subscriptions limit) and PRO plans, as well as base currency updates.
• Subscription Management: Create, pause/resume, and delete subscriptions with real-time API error feedback.

## Tech Stack

• React 19
• TypeScript
• Vite
• Native Fetch API

## Getting Started

Prerequisites

Make sure the backend server (Subscription-Tracker-API) is running locally on http://localhost:3000.

## Installation & Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open http://localhost:5173 in your browser.
