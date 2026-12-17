const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const app = express();
const port = process.env.PORT || 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

// 1. External API endpoint: Fetch jokes from JokeAPI
app.get('/api/jokes', async (req, res) => {
  try {
    const category = req.query.category || 'Any';
    const response = await fetch(
      `https://v2.jokeapi.dev/joke/${category}?safe-mode&amount=6`
    );
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch from JokeAPI' });
  }
});

// 2. Read from Supabase: Get saved jokes
app.get('/api/saved-jokes', async (req, res) => {
  try {
    const audience = req.query.audience;
    let query = supabase.from('saved_jokes').select('*');
    if (audience && audience !== 'All') {
      query = query.eq('best_audience', audience);
    }
    const { data, error } = await query;
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Write to Supabase: Save a joke to a folder
app.post('/api/saved-jokes', async (req, res) => {
  try {
    const { joke_text, category, best_audience, rating } = req.body;
    const { data, error } = await supabase
      .from('saved_jokes')
      .insert([{ joke_text, category, best_audience, rating }])
      .select();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
const path = require('path');

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});

module.exports = app;
