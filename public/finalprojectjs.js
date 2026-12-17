const jokesContainer = document.getElementById('jokes-container');
const savedContainer = document.getElementById('saved-jokes-container');
const audienceFilter = document.getElementById('audience-filter');
const upvotesChartCanvas = document.getElementById('upvotes-chart');

const audienceNames = ['Teachers', 'Party Hosts', 'Team Leaders', 'Daycare Workers'];
const safetyLevels = ['Safe', 'Review Needed', 'NSFW / Flagged'];

function getUpvoteCounts() {
  const saved = localStorage.getItem('jester_upvotes');
  if (saved) return JSON.parse(saved);
  return {
    'Teachers': 0,
    'Party Hosts': 0,
    'Team Leaders': 0,
    'Daycare Workers': 0
  };
}

function addUpvote(audience) {
  const counts = getUpvoteCounts();
  counts[audience] = (counts[audience] || 0) + 1;
  localStorage.setItem('jester_upvotes', JSON.stringify(counts));
}

function renderUpvotesChart() {
  if (!upvotesChartCanvas || typeof Chart === 'undefined') return;
  const counts = getUpvoteCounts();

  new Chart(upvotesChartCanvas, {
    type: 'bar',
    data: {
      labels: audienceNames,
      datasets: [{
        label: 'Upvoted Jokes',
        data: audienceNames.map((name) => counts[name] || 0),
        backgroundColor: ['#FFBE0B', '#FB5607', '#3A86FF', '#FF006E'],
        borderColor: '#8338EC',
        borderWidth: 2,
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1 }
        }
      }
    }
  });
}

function getSafetyClass(label) {
  return label === 'Safe' ? 'safety-badge' : 'safety-badge flagged-badge';
}

async function loadJokes(category, audience) {
  if (!jokesContainer) return;
  jokesContainer.innerHTML = '<p class="muted">Jokes incoming...</p>';
  try {
    const res = await fetch(`/api/jokes?category=${encodeURIComponent(category)}`);
    const data = await res.json();
    const list = data.jokes || [data];

    jokesContainer.innerHTML = '';
    list.forEach((joke) => {
      const isTwoPart = joke.type === 'twopart';
      const frontText = isTwoPart ? joke.setup : 'Click to reveal this joke';
      const backText = isTwoPart ? joke.delivery : joke.joke;
      const fullText = isTwoPart ? `${joke.setup} ${joke.delivery}` : joke.joke;

      const activeFlags = joke.flags
        ? Object.keys(joke.flags).filter((key) => joke.flags[key])
        : [];
      let currentSafety = joke.safe
        ? 'Safe'
        : activeFlags.length > 0
          ? `Flagged: ${activeFlags.join(', ')}`
          : 'NSFW / Flagged';
      let currentClass = getSafetyClass(currentSafety);

      const card = document.createElement('div');
      card.className = 'flip-card';
      card.innerHTML = `
        <div class="flip-card-inner">
          <div class="flip-card-front">
            <div class="card-badges">
              <span class="badge">${joke.category}</span>
              <button type="button" class="${currentClass} safety-toggle" title="Click to change safety level">${currentSafety}</button>
            </div>
            <p class="card-center-text">${frontText}</p>
            <span class="flip-hint">Click card to flip and reveal joke</span>
          </div>
          <div class="flip-card-back">
            <div class="card-badges">
              <button type="button" class="${currentClass} safety-toggle" title="Click to change safety level">${currentSafety}</button>
            </div>
            <p class="card-center-text">${backText}</p>
            <div class="card-actions">
              <button class="upvote-btn">Upvote (<span>0</span>)</button>
              <button class="save-btn">Save Joke</button>
            </div>
          </div>
        </div>
      `;

      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        card.classList.toggle('flipped');
      });

      const safetyButtons = card.querySelectorAll('.safety-toggle');
      safetyButtons.forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const currentIndex = safetyLevels.indexOf(currentSafety);
          const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % safetyLevels.length;
          currentSafety = safetyLevels[nextIndex];
          currentClass = getSafetyClass(currentSafety);

          safetyButtons.forEach((b) => {
            b.textContent = currentSafety;
            b.className = `${currentClass} safety-toggle`;
          });
        });
      });

      const upvoteBtn = card.querySelector('.upvote-btn');
      upvoteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const countSpan = upvoteBtn.querySelector('span');
        countSpan.textContent = Number(countSpan.textContent) + 1;
        addUpvote(audience);
      });

      card.querySelector('.save-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        saveJoke(fullText, audience, currentSafety);
      });

      jokesContainer.appendChild(card);
    });
  } catch (err) {
    console.error('Error loading jokes:', err);
    jokesContainer.innerHTML = '<p class="muted">Issue loading joke. Try again.</p>';
  }
}

async function saveJoke(jokeText, bestAudience, safetyLabel) {
  try {
    const res = await fetch('/api/saved-jokes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        joke_text: jokeText,
        best_audience: bestAudience,
        rating: safetyLabel || 'Safe'
      })
    });

    if (!res.ok) {
      const errorData = await res.text();
      console.error('Save error response:', errorData);
      throw new Error(errorData || 'Save failed');
    }

    alert(`Saved to ${bestAudience}!`);
    loadSavedJokes(audienceFilter ? audienceFilter.value : 'All');
  } catch (err) {
    alert(`Failed to save joke: ${err.message}`);
  }
}

async function loadSavedJokes(audience = 'All') {
  if (!savedContainer) return;
  savedContainer.innerHTML = '<p class="muted">Saved jokes loading...</p>';
  try {
    const res = await fetch(`/api/saved-jokes?audience=${encodeURIComponent(audience)}`);
    const jokes = await res.json();

    if (!Array.isArray(jokes) || jokes.length === 0) {
      savedContainer.innerHTML = '<p class="muted">This audience is board, no saved jokes yet.</p>';
      return;
    }

    savedContainer.innerHTML = '';
    jokes.forEach((item) => {
      const label = item.rating || 'Safe';
      const badgeClass = getSafetyClass(label);
      const card = document.createElement('div');
      card.className = 'joke-card';
      card.innerHTML = `
        <div>
          <div class="card-badges">
            <span class="badge">${item.best_audience || 'Saved'}</span>
            <span class="${badgeClass}">${label}</span>
          </div>
          <p>${item.joke_text}</p>
        </div>
      `;
      savedContainer.appendChild(card);
    });
  } catch (err) {
    savedContainer.innerHTML = '<p class="muted">Error loading saved jokes.</p>';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderUpvotesChart();

  document.querySelectorAll('.audience-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      loadJokes(btn.dataset.category, btn.dataset.audience);
    });
  });

  if (audienceFilter) {
    audienceFilter.addEventListener('change', () => {
      loadSavedJokes(audienceFilter.value);
    });
    loadSavedJokes();
  }
});
