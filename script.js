const sampleSentences = [
  "I love NLP",
  "I love machine learning",
  "I love artificial intelligence",
  "Natural language processing is a part of artificial intelligence",
  "Natural language processing helps computers understand human language",
  "Machine learning helps computers learn from data",
  "Artificial intelligence is changing the world",
  "Artificial intelligence uses data to make predictions",
  "A language model predicts the next word",
  "The next word prediction model learns from sentences",
  "NLP is used in chatbots and translation",
  "Chatbots use natural language processing"
];

let activeSentences = [...sampleSentences];
let modelCounts = { unigram: new Map(), bigram: new Map(), trigram: new Map() };
let totalWordCount = 0;
let vocabulary = new Set();

const sentenceInput = document.getElementById('sentenceInput');
const modelSelect = document.getElementById('modelSelect');
const predictionResults = document.getElementById('predictionResults');
const noPrediction = document.getElementById('noPrediction');
const resultContext = document.getElementById('resultContext');
const resultExplain = document.getElementById('resultExplain');
const modelUsed = document.getElementById('modelUsed');
const matchCount = document.getElementById('matchCount');
const datasetInput = document.getElementById('datasetInput');
const trainMessage = document.getElementById('trainMessage');

function tokenize(text) {
  return text.toLowerCase().match(/[a-z0-9']+/g) || [];
}

function addCount(map, context, nextWord) {
  if (!map.has(context)) map.set(context, new Map());
  const nextCounts = map.get(context);
  nextCounts.set(nextWord, (nextCounts.get(nextWord) || 0) + 1);
}

function trainModel(sentences) {
  modelCounts = { unigram: new Map(), bigram: new Map(), trigram: new Map() };
  vocabulary = new Set();
  totalWordCount = 0;

  sentences.forEach(sentence => {
    const words = tokenize(sentence);
    totalWordCount += words.length;
    words.forEach((word, index) => {
      vocabulary.add(word);
      addCount(modelCounts.unigram, '*', word);
      if (index >= 1) addCount(modelCounts.bigram, words[index - 1], word);
      if (index >= 2) addCount(modelCounts.trigram, `${words[index - 2]} ${words[index - 1]}`, word);
    });
  });
  updateDatasetStats(sentences.length);
}

function updateDatasetStats(sentenceCount) {
  document.getElementById('sentenceCount').textContent = sentenceCount;
  document.getElementById('wordCount').textContent = totalWordCount;
  document.getElementById('vocabCount').textContent = vocabulary.size;
}

function getRankedPredictions(text, chosenModel) {
  const words = tokenize(text);
  if (words.length === 0) return { predictions: [], used: chosenModel, matchTotal: 0, context: '' };

  let map;
  let context;
  let used = chosenModel;

  if (chosenModel === 'trigram' && words.length >= 2) {
    context = words.slice(-2).join(' ');
    map = modelCounts.trigram.get(context);
    if (!map) {
      used = 'bigram';
      context = words[words.length - 1];
      map = modelCounts.bigram.get(context);
    }
  } else if (chosenModel === 'trigram') {
    used = 'bigram';
    context = words[words.length - 1];
    map = modelCounts.bigram.get(context);
  } else if (chosenModel === 'bigram') {
    context = words[words.length - 1];
    map = modelCounts.bigram.get(context);
  } else {
    context = '*';
    map = modelCounts.unigram.get(context);
  }

  if (!map || map.size === 0) return { predictions: [], used, matchTotal: 0, context };
  const total = [...map.values()].reduce((sum, count) => sum + count, 0);
  const predictions = [...map.entries()]
    .map(([word, count]) => ({ word, count, probability: Math.round((count / total) * 100) }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
    .slice(0, 5);
  return { predictions, used, matchTotal: total, context };
}

function renderPrediction() {
  const phrase = sentenceInput.value.trim();
  const selected = modelSelect.value;
  const result = getRankedPredictions(phrase, selected);
  resultContext.innerHTML = phrase ? `For: <strong>“${escapeHtml(phrase)}”</strong>` : 'Enter a phrase to begin.';
  modelUsed.textContent = result.used.toUpperCase();
  matchCount.textContent = `${result.matchTotal} matching occurrence${result.matchTotal === 1 ? '' : 's'}`;

  if (!result.predictions.length) {
    predictionResults.classList.add('hidden');
    noPrediction.classList.remove('hidden');
    resultExplain.innerHTML = '<span class="explain-icon">i</span><span>No matching word pattern was found. Try another phrase, select unigram, or add sentences containing this phrase to your dataset.</span>';
    return;
  }

  noPrediction.classList.add('hidden');
  predictionResults.classList.remove('hidden');
  const maxCount = result.predictions[0].count;
  predictionResults.innerHTML = result.predictions.map((item, index) => {
    const barWidth = Math.max(8, (item.count / maxCount) * 100);
    return `<div class="prediction-item"><span class="rank">${String(index + 1).padStart(2, '0')}</span><span class="word">${escapeHtml(item.word)}</span><span class="result-meter"><i style="width:${barWidth}%"></i></span><b>${item.probability}%</b></div>`;
  }).join('');

  const modelText = result.used === 'trigram'
    ? 'The trigram model matched the previous two words and counted the words that followed them.'
    : result.used === 'bigram'
      ? 'The bigram model matched the previous word and counted the words that followed it.'
      : 'The unigram model ranked words by how often they appear in the training sentences, without using context.';
  resultExplain.innerHTML = `<span class="explain-icon">i</span><span>${modelText}</span>`;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function trainFromEditor() {
  const lines = datasetInput.value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (!lines.length) {
    trainMessage.textContent = 'Please add at least one sentence before training.';
    trainMessage.style.color = '#c16c54';
    return;
  }
  activeSentences = lines;
  trainModel(activeSentences);
  trainMessage.textContent = `Model trained successfully using ${lines.length} sentence${lines.length === 1 ? '' : 's'}.`;
  trainMessage.style.color = '#469784';
  renderPrediction();
}

document.getElementById('predictButton').addEventListener('click', renderPrediction);
sentenceInput.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') renderPrediction();
});
modelSelect.addEventListener('change', renderPrediction);
document.querySelectorAll('.example-chip').forEach(button => {
  button.addEventListener('click', () => {
    sentenceInput.value = button.dataset.example;
    renderPrediction();
  });
});
document.getElementById('trainButton').addEventListener('click', trainFromEditor);
document.getElementById('resetDataset').addEventListener('click', () => {
  datasetInput.value = sampleSentences.join('\n');
  trainFromEditor();
  trainMessage.textContent = 'Sample dataset restored and model retrained.';
});

datasetInput.value = sampleSentences.join('\n');
trainModel(activeSentences);
renderPrediction();
