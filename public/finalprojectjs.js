const jokesContainer = document.getElementById('jokes-container');
const savedContainer = document.getElementById('saved-jokes-container');
const audienceFilter = document.getElementById('audience-filter');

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
      const safetyLabel = joke.safe === false ? 'Review Needed' : 'Safe Mode';

      const card = document.createElement('div');
      card.className = 'flip-card';
      card.innerHTML = `
        <div class="flip-card-inner">
          <div class="flip-card-front">
            <div>
              <div class="card-badges">
                <span class="badge">${joke.category}</span>
                <span class="safety-badge">${safetyLabel}</span>
              </div>
              <p>${frontText}</p>
            </div>
            <span class="flip-hint">Click card to flip and reveal joke</span>
          </div>
          <div class="flip-card-back">
            <div>
              <div class="card-badges">
                <span class="badge">${audience}</span>
                <span class="safety-badge">${safetyLabel}</span>
              </div>
              <p>${backText}</p>
            </div>
            <div class="card-actions">
              <button class="upvote-btn">Upvote (<span>0</span>)</button>
              <button class="save-btn">Save to ${audience}</button>
            </div>
          </div>
        </div>
      `;

      // Flip card on click (ignore button clicks inside the card)
      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        card.classList.toggle('flipped');
      });

      // Upvote counter
      const upvoteBtn = card.querySelector('.upvote-btn');
      upvoteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const countSpan = upvoteBtn.querySelector('span');
        countSpan.textContent = Number(countSpan.textContent) + 1;
      });

      // Save to Supabase
      card.querySelector('.save-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        saveJoke(fullText, joke.category, audience, safetyLabel);
      });

      jokesContainer.appendChild(card);
    });
  } catch (err) {
    jokesContainer.innerHTML = '<p class="muted">Issue loading joke. Try again.</p>';
  }
}

async function saveJoke(jokeText, category, bestAudience, safetyLabel) {
  try {
    const res = await fetch('/api/saved-jokes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        joke_text: jokeText,
        category,
        best_audience: bestAudience,
        rating: safetyLabel || 'Family Friendly'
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
      const card = document.createElement('div');
      card.className = 'joke-card';
      card.innerHTML = `
        <div>
          <div class="card-badges">
            <span class="badge">${item.best_audience || item.category}</span>
            <span class="safety-badge">${item.rating || 'Safe Mode'}</span>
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

// Button listeners
document.querySelectorAll('.cat-btn').forEach((btn) => {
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
  loadSavedJokes();
}
