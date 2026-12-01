# NestMate – All-in-One Living Assistant

An AI-powered personal living assistant that integrates
personalized meal planning, grocery management, budget
tracking, and conversational AI into a unified web application.

Developed as a Master's project for CPSC 597 at
California State University, Fullerton.

## Key Features

- User registration and JWT-based authentication
- Personalized dietary preferences and settings
- TF-IDF and cosine similarity recipe recommendations
- Curated catalog of 28 recipes
- Recipe details and favorite recipes
- Weekly meal calendar
- Automated grocery list generation
- Persistent grocery shopping checklists
- Grocery price comparison across US retailers
- Weekly budget and expense tracking
- OCR-based receipt scanning
- Local generative AI assistant using Ollama
- Persistent chat history
- Responsive user interface

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Recommendation Engine | TF-IDF, Cosine Similarity |
| Generative AI | Ollama, Llama 3.2 1B |
| Receipt Scanning | Tesseract.js, Multer |
| API Communication | REST APIs, Axios |
| Version Control | Git, GitHub |

## System Architecture

React Frontend
    |
    REST APIs
    |
Node.js / Express Backend
    |
    +-- MongoDB Atlas
    +-- TF-IDF Recommendation Engine
    +-- Grocery Generation Service
    +-- Price Comparison Service
    +-- Receipt OCR
    +-- Ollama / Llama 3.2

## Recommendation Engine

NestMate uses content-based filtering with TF-IDF
and cosine similarity to rank recipes according to
user preferences, including dietary requirements,
preferred cuisines and cooking time.

The system uses a curated recipe catalog rather than
a separately trained predictive model.

## Ask NestMate

Ask NestMate integrates the pretrained Llama 3.2 1B
language model through Ollama.

The backend provides relevant application context,
including user preferences, saved meals, grocery
lists and weekly budget information.

A rule-based fallback supports basic assistance when
the local language model is unavailable.

## Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Ollama

### Clone the Repository

    git clone https://github.com/neolaalmeida/NestMate.git
    cd NestMate

### Backend Setup

    cd backend
    npm install

Create a .env file using .env.example as a template.

Configure your MongoDB connection string and JWT secret.

    npm run dev

The backend runs on http://localhost:5050.

### Frontend Setup

Open a separate terminal:

    cd frontend
    npm install
    npm run dev

The frontend runs on http://localhost:5173.

### Local AI Setup

Install Ollama from https://ollama.com/download.

Download the language model:

    ollama pull llama3.2:1b

Ensure Ollama is running on port 11434 before using
Ask NestMate.

## Application Workflow

1. Register or log in.
2. Configure dietary preferences and weekly budget.
3. Discover personalized recipe recommendations.
4. Select recipes and create a weekly meal calendar.
5. Generate a consolidated grocery list.
6. Compare estimated grocery prices.
7. Track expenses and scan receipts.
8. Interact with Ask NestMate for personalized assistance.

## Current Limitations

- Grocery price comparisons use demonstration data,
  not live retailer prices.
- Live retailer API integration requires further development.
- The recipe catalog currently contains 28 recipes.
- Some recipes lack complete quantities and cooking instructions.
- Local AI responses may contain inaccuracies.
- Comprehensive production testing and deployment
  remain future work.

## Future Enhancements

- Live grocery retailer API integration
- Expanded MongoDB recipe catalog
- Standardized ingredient quantities and package sizes
- Advanced spending analytics
- Pantry and inventory management
- Improved AI response grounding
- Cloud deployment and mobile optimization

## Author

Neola Nikhil Almeida

Master of Science in Computer Science
California State University, Fullerton

Course: CPSC 597 – Master's Project
Advisor: Dr. Doina Bein
Semester: Fall 2026
