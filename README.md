# NLP Next Word Predictor

An interactive, beginner-friendly website that demonstrates **next-word prediction for multiple sentences** using simple N-gram language models.

## Features

- Predicts possible next words from a phrase.
- Demonstrates Unigram, Bigram, and Trigram models.
- Includes a sample training dataset with multiple sentences.
- Lets users edit the training sentences and retrain the model in the browser.
- Shows ranked predictions and simple frequency-based percentages.
- Includes short explanations of the NLP concepts.
- Runs entirely in a web browser. No Python, server, or installation is required.

## Project files

- `index.html` — website structure and content.
- `style.css` — responsive page design.
- `script.js` — N-gram training and next-word prediction logic.

## How to run

1. Download or clone this repository.
2. Open the project folder.
3. Double-click `index.html` to open it in Chrome, Edge, or another browser.

You can also open the folder in VS Code and use the Live Server extension, but it is optional.

## How it works

The website tokenizes the training sentences and counts:

- **Unigram:** frequency of individual words.
- **Bigram:** words that follow the previous one word.
- **Trigram:** words that follow the previous two words.

When the user enters a phrase, the chosen model finds matching patterns and ranks possible next words by frequency. The Trigram model backs off to Bigram when a two-word context is not found.

The percentages are relative frequencies among the matching patterns, not confidence scores from a large trained AI model.

## Publish free with GitHub Pages

1. Create a new **Public** repository on GitHub, for example `nlp-next-word-predictor`.
2. Upload `index.html`, `style.css`, `script.js`, and `README.md` to the repository's main branch (`main`).
3. Open the repository's **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Choose branch **main** and folder **/(root)**, then click **Save**.
6. After GitHub Pages publishes the site, your website link will appear on the Pages settings screen. It usually has this format: `https://YOUR-USERNAME.github.io/nlp-next-word-predictor/`.

## Technologies

HTML5 · CSS3 · JavaScript · N-gram language modelling

## Note

This is an educational mini project that demonstrates basic statistical language modelling. It is not a production autocomplete system and does not use a cloud AI API.
