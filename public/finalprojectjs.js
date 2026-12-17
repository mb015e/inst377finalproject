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
      const text = joke.type === 'twopart'
        ? `${joke.setup} ${joke.delivery}`
        : joke.joke;

      const card = document.createElement('div');
      card.className = 'joke-card';
      card.innerHTML = `
        <div>
          <span class="badge">${joke.category}</span>
          <p>${text}</p>
        </div>
        <button class="save-btn">Save to ${audience}</button>
      `;

      card.querySelector('.save-btn').addEventListener('click', () => {
        saveJoke(text, joke.category, audience);
      });

      jokesContainer.appendChild(card);
    });
  } catch (err) {
    jokesContainer.innerHTML = '<p class="muted">Issue loading joke. Try again.</p>';
  }
}

async function saveJoke(jokeText, category, bestAudience) {
  try {
    const res = await fetch('/api/saved-jokes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        joke_text: jokeText,
        category,
        best_audience: bestAudience,
        rating: 'Family Friendly'
      })
    });

    if (!res.ok) throw new Error('Save failed');
    alert(`Saved to ${bestAudience}!`);
    loadSavedJokes(audienceFilter ? audienceFilter.value : 'All');
  } catch (err) {
    alert('Failed to save joke, check your supabase table and keys.');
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
          <span class="badge">${item.best_audience || item.category}</span>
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
document.querySelectorAll('.controls button').forEach((btn) => {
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
