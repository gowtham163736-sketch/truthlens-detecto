document.addEventListener('DOMContentLoaded', () => {
    // Show glass container with animation
    setTimeout(() => {
        document.getElementById('inputContainer').classList.add('show');
    }, 400);

    const checkBtn = document.getElementById('checkBtn');
    const textInput = document.getElementById('textInput');
    const resultContainer = document.getElementById('resultContainer');
    const loader = document.getElementById('loader');
    const btnText = document.getElementById('btnText');

    checkBtn.addEventListener('click', async () => {
        const text = textInput.value.trim();
        if (!text) {
            textInput.focus();
            return;
        }

        // Loading State
        checkBtn.disabled = true;
        loader.style.display = 'inline-block';
        btnText.textContent = 'Analyzing...';
        resultContainer.style.display = 'none';

        try {
            const response = await fetch('/api/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text })
            });
            const data = await response.json();
            
            if(data.error) {
                alert("Error: " + data.error);
                return;
            }

            // Populate Result
            renderResult(data);

        } catch (err) {
            console.error(err);
            alert("Failed to connect to the server. Please ensure the backend is running.");
        } finally {
            checkBtn.disabled = false;
            loader.style.display = 'none';
            btnText.textContent = 'Analyze Authenticity';
        }
    });

    function renderResult(data) {
        resultContainer.style.display = 'block';
        
        // Remove animation initially to re-trigger
        resultContainer.classList.remove('show');
        void resultContainer.offsetWidth; // trigger reflow
        resultContainer.classList.add('show');

        const isReal = data.prediction === 'Real News';
        const color = isReal ? 'var(--success)' : 'var(--danger)';
        const icon = isReal ? '✅' : '🚨';
        
        resultContainer.style.borderColor = color;
        
        document.getElementById('resultTitle').style.color = color;
        document.getElementById('resultTitle').innerHTML = `${icon} ${data.prediction}`;
        
        const prob = (data.probability * 100).toFixed(1);
        document.getElementById('confidenceText').textContent = `Confidence: ${prob}%`;
        
        const fill = document.getElementById('confidenceFill');
        fill.style.width = '0%';
        fill.style.backgroundColor = color;
        setTimeout(() => { fill.style.width = `${prob}%`; }, 100);

        // Render features
        const explainability = document.getElementById('explainability');
        if (data.top_words && data.top_words.length > 0) {
            explainability.style.display = 'block';
            const badgesContainer = document.getElementById('badgesContainer');
            badgesContainer.innerHTML = '';
            
            data.top_words.forEach(indicator => {
                const span = document.createElement('span');
                const isCredible = indicator.impact === 'credible';
                span.className = `badge ${isCredible ? 'badge-credible' : 'badge-suspicious'}`;
                span.innerHTML = `${isCredible ? '⬆️' : '⬇️'} ${indicator.word}`;
                badgesContainer.appendChild(span);
            });
        } else {
            explainability.style.display = 'none';
        }
    }

    // --- Live News Feature ---
    const liveNewsLoader = document.getElementById('liveNewsLoader');
    const newsList        = document.getElementById('newsList');
    const newsSearch      = document.getElementById('newsSearch');
    const newsSearchBtn   = document.getElementById('newsSearchBtn');
    const categoryBtns    = document.querySelectorAll('.cat-btn');
    let activeCategory    = 'general';

    function renderArticles(articles) {
        newsList.innerHTML = '';
        if (!articles || articles.length === 0) {
            newsList.innerHTML = '<div style="color:var(--text-muted); text-align:center; padding:2rem;">No articles found.</div>';
            return;
        }
        articles.forEach(article => {
            const item = document.createElement('div');
            item.className = 'news-item';
            const dateStr = article.publishedAt ? new Date(article.publishedAt).toLocaleString() : '';
            const imgHtml = article.urlToImage
                ? `<img src="${article.urlToImage}" class="news-thumb" onerror="this.style.display='none'"/>`
                : '';
            item.innerHTML = `
                <div class="news-item-inner">
                    ${imgHtml}
                    <div class="news-content">
                        <div class="news-title">${article.title || ''}</div>
                        <div class="news-desc">${article.description || ''}</div>
                        <div class="news-meta">
                            <span class="news-source">📰 ${article.source || ''}</span>
                            <span>${dateStr}</span>
                        </div>
                    </div>
                </div>
            `;
            item.title = 'Click to analyze this headline';
            item.addEventListener('click', () => handleNewsClick(article));
            newsList.appendChild(item);
        });
        document.getElementById('liveNewsContainer').classList.add('show');
    }

    async function loadLiveNews(category = 'general') {
        liveNewsLoader.style.display = 'inline-block';
        newsList.innerHTML = '';
        try {
            const response = await fetch(`/api/live?country=in&category=${category}&pageSize=10`);
            const data = await response.json();
            if (data.error) {
                newsList.innerHTML = `<div style="color:var(--danger)">Error: ${data.error}</div>`;
                return;
            }
            renderArticles(data.articles);
        } catch (err) {
            console.error(err);
            newsList.innerHTML = `<div style="color:var(--danger)">Network error loading news.</div>`;
        } finally {
            liveNewsLoader.style.display = 'none';
        }
    }

    async function searchNews(query) {
        liveNewsLoader.style.display = 'inline-block';
        newsList.innerHTML = '';
        try {
            const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
            const data = await response.json();
            if (data.error) {
                newsList.innerHTML = `<div style="color:var(--danger)">Error: ${data.error}</div>`;
                return;
            }
            renderArticles(data.articles);
        } catch (err) {
            newsList.innerHTML = `<div style="color:var(--danger)">Search failed.</div>`;
        } finally {
            liveNewsLoader.style.display = 'none';
        }
    }

    async function handleNewsClick(article) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        // Prefer title + description for richer analysis
        const analysisText = [article.title, article.description].filter(Boolean).join('. ');
        textInput.value = analysisText;
        checkBtn.click();
    }

    // Category tab switching
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeCategory = btn.dataset.cat;
            newsSearch.value = '';
            loadLiveNews(activeCategory);
        });
    });

    // Search
    newsSearchBtn.addEventListener('click', () => {
        const query = newsSearch.value.trim();
        if (query) searchNews(query);
    });
    newsSearch.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const query = newsSearch.value.trim();
            if (query) searchNews(query);
        }
    });

    // Load news on init
    loadLiveNews();
});
