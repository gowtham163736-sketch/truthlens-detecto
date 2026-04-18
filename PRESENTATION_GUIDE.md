# TruthLens - Presentation & Viva Guide

This document is designed to help you explain the TruthLens project to faculty members during a final review or viva. It covers the architecture, the problem statement, and deep technical details about the model's Explainable AI features.

---

## 1. Project Architecture (The Tech Stack)

Faculty appreciate a clear understanding of the project's structure. You can present this as a standard **Decoupled Client-Server Architecture**:

* **Frontend (React / Vite):** 
  * Handles the UI and User Experience. 
  * Employs modern "Glassmorphism" styling via pure CSS.
  * Connects to the backend via asynchronous API calls (AJAX/Fetch).
* **Backend (Python / Flask):** 
  * A RESTful API that handles business logic and predictive routing.
  * Uses **SQLite** for data persistence (logging prediction history).
* **Machine Learning Engine:** 
  * A **Linear Support Vector Classifier (Linear SVC)** trained on NLP (Natural Language Processing) techniques like **TF-IDF Vectorization** to turn text strings into analyzable numeric data.

---

## 2. Presentation Script & Talking Points

If you need to give a quick overview, use this flow:

### The Problem
> "In today's digital age, the rapid spread of misinformation and fake news on social media is a major threat to public trust. People struggle to verify whether a news article or excerpt is factually credible or fabricated. My goal was to build a reliable, accessible tool to solve this."

### The Solution
> "I developed TruthLens, a full-stack, decoupled web application. Users paste text into the interface, and the backend machine learning engine processes the text and instantly returns a prediction, a confidence score, and explainable metrics."

### Key Achievements
> "By splitting the frontend into React and the backend into Flask, I created a highly scalable architecture. Furthermore, I focused heavily on User Experience (UX), ensuring that color coding and modern layouts make the application feel intuitive and professional."

---

## 3. Explaining the "Key Indicators" (Explainable AI)

This is the most technically impressive feature. It avoids the "Black Box" problem of AI.

### How to Explain it to Faculty:
> "To ensure that TruthLens provides transparency, I implemented an **Explainable AI (XAI)** feature called Key Indicators.
>
> When the Linear SVC model processes the text through the TF-IDF Vectorizer, it doesn't just return a raw probability. My backend logic digs into the model's mathematical coefficients to identify the exact words in the user's submission that had the highest weight in deciding the outcome.
>
> We sort these words by their absolute mathematical influence. If a highly influential word has a positive weight, the UI tags it as **Credible** (highlighted in Green). If it has a negative weight, it is tagged as **Suspicious** (highlighted in Red). This provides immediate transparency to the user."

### The Technical Logic (For your own understanding if asked):
1. **The Weights Array:** During training, `model.coef_` assigns a numerical weight to every word. Positives correlate with Real, Negatives with Fake.
2. **Analysis:** The `predictor.py` script takes the user text, vectorizes it, and matches the words against their trained weights.
3. **Sorting:** It uses `abs()` to sort words by the strength of their influence (regardless of positive or negative).
4. **Display:** It returns the Top 8 most impactful words to the React UI to map into badges.

---

## 4. Future Scope (What's Next?)

If asked, "How could you improve this system?"
* **Model Upgrade:** Migrating from a traditional Linear SVC to a Deep Learning Transformer model (like BERT) to capture semantic sentence meaning, rather than just word frequencies.
* **Continuous Learning:** Creating an admin dashboard where admins can flag incorrect predictions, and using that database to periodically retrain and improve the model.
* **Browser Extension:** Building a Chrome extension that allows users to highlight text on any webpage and instantly query the TruthLens backend without leaving the page.
