# Survey and Form Builder

A full-stack web application for creating dynamic surveys and forms with AI-powered suggestions. Built with React, Node.js, Express, and MongoDB.

![React](https://img.shields.io/badge/React-18.2-blue) ![Node.js](https://img.shields.io/badge/Node.js-18+-green) ![MongoDB](https://img.shields.io/badge/MongoDB-6+-brightgreen)

## Features

- Drag-and-drop form builder
- Multiple field types (text, email, phone, date, dropdowns, ratings, etc.)
- Real-time form preview
- AI-powered form generation using Google Gemini
- Response collection and management
- Analytics dashboard with charts
- CSV export functionality
- Shareable form links

## Tech Stack

- Frontend: React, React Router, Chart.js
- Backend: Node.js, Express
- Database: MongoDB
- AI Integration: Google Gemini API

## Setup

### Requirements

- Node.js 18+
- MongoDB
- Gemini API key

### Installation

```bash
npm run install:all
```

### Configuration

Create `server/.env`:

```env
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
PORT=5000
```

### Run

```bash
npm run dev
```

Opens at http://localhost:3000

## Usage

1. Create a new form from the dashboard
2. Add fields manually or use AI generation
3. Save and publish the form
4. Share the link to collect responses
5. View analytics and export data

## License

MIT
