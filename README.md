# The Jester's Vault

Madison Ellis Final Project - The Jester's Vault  
Live Site: https://inst377finalproject-eosin.vercel.app/home.html

Finding appropriate jokes for different age groups can be time-consuming. This web application's purpose is to make joke discovery easier through interactive discovery and organization so jokes are tailored to the user's audience. The JokeAPI provides the jokes, which users can explore through Jeopardy-style flip cards and save to audience-specific folders backed by a Supabase database.

For this web application, the target browsers are modern desktop browsers including Google Chrome, Microsoft Edge, and Safari on macOS.

## Developer Manual Link
* Jump to Developer Manual: #developer-manual
* GitHub Repository: https://github.com/mb015e/inst377finalproject.git

---

# Developer Manual

## Installation and Dependencies
1. Clone the repository:
```bash
git clone [https://github.com/mb015e/inst377finalproject.git](https://github.com/mb015e/inst377finalproject.git)
```
2. Navigate into the project directory:
```bash
cd inst377finalproject
```
3. Install all required dependencies:
```bash
npm install
```
4. Create a .env file in the root directory and add your Supabase credentials:
```bash
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_publishable_key
```

## How to Run the Application on a Server
* Run the Express server locally:
```bash
npm start
```
* Once running, open http://localhost:3000 in your browser.
* For production, the site is deployed on Vercel using vercel.json to route requests through index.js.

## Running Tests
1. Open jokes.html and click each audience button to confirm JokeAPI loads.
2. Click a card to flip it, click Save Joke, and verify the joke appears in My Saved Vault to confirm the Supabase saved_jokes table works.
3. Click Upvote on a joke card, then return to home.html and confirm the Chart.js bar chart updates.

## Server API Endpoints
- GET /: Serves the main landing page (public/home.html).
- GET /api/jokes: Fetches up to 9 jokes from JokeAPI for the requested category (Pun, Misc, Programming, Christmas, or Any).
- GET /api/saved-jokes: Retrieves saved jokes from the Supabase saved_jokes table, optionally filtered by best_audience.
- POST /api/saved-jokes: Saves a new joke (joke_text, best_audience, rating) to the Supabase saved_jokes table and returns status 201.

## Known Bugs and Future Roadmap
* Known Limitations: Upvote counts are stored in the browser's localStorage instead of Supabase, so vote totals do not sync across different browsers or devices.
* Future Roadmap: Store upvotes in Supabase, add a delete button for saved jokes, and add a custom joke submission form.
