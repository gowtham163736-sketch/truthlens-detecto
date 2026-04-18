import { useState, useEffect } from 'react';
import { predictNews, getLiveNews, searchNews } from './services/api';

function App() {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [predictLoading, setPredictLoading] = useState(false);
  
  const [articles, setArticles] = useState([]);
  const [newsLoading, setNewsLoading] = useState(false);
  const [category, setCategory] = useState('general');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { id: 'general', label: '🌐 General' },
    { id: 'technology', label: '💻 Tech' },
    { id: 'business', label: '📈 Business' },
    { id: 'sports', label: '🏏 Sports' },
    { id: 'science', label: '🔬 Science' },
    { id: 'health', label: '🏥 Health' },
    { id: 'entertainment', label: '🎬 Entertainment' },
  ];

  useEffect(() => {
    fetchNews();
  }, [category]);

  const fetchNews = async () => {
    setNewsLoading(true);
    try {
      const data = await getLiveNews(category);
      if (data.articles) setArticles(data.articles);
    } catch (err) {
      console.error('Failed to fetch news:', err);
    }
    setNewsLoading(false);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setNewsLoading(true);
    try {
      const data = await searchNews(searchQuery);
      if (data.articles) setArticles(data.articles);
    } catch (err) {
      console.error('Search failed:', err);
    }
    setNewsLoading(false);
  };

  const handlePredict = async () => {
    if (!text) return;
    setPredictLoading(true);
    try {
      const data = await predictNews(text);
      setResult(data);
    } catch (err) {
      console.error(err);
    }
    setPredictLoading(false);
  };

  const handleArticleClick = (article) => {
    setText(article.description || article.title);
    window.scrollTo({ top: 100, behavior: 'smooth' });
  };

  return (
    <div>
      <header>
        <h1>TruthLens</h1>
        <div className="subtitle">AI-Powered Fake News Detection using Linear SVC</div>
      </header>

      <main>
        {/* Input Section */}
        <div className="glass-container">
          <h2 style={{ marginTop: 0, marginBottom: '1rem' }}>Check an Article</h2>
          <textarea
            rows="6"
            placeholder="Paste news text here to verify its authenticity..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button className="btn" onClick={handlePredict} disabled={predictLoading}>
            {predictLoading && <span className="loader"></span>}
            {predictLoading ? 'Analyzing...' : 'Analyze Authenticity'}
          </button>
        </div>

        {/* Result Section */}
        {result && (
          <div className="glass-container" style={{
            borderLeft: `6px solid ${result.prediction === 'Real News' ? 'var(--success)' : 'var(--danger)'}`
          }}>
            <h2 style={{ color: result.prediction === 'Real News' ? 'var(--success)' : 'var(--danger)', marginTop: 0, fontSize: '2.2rem' }}>
              {result.prediction === 'Real News' ? '✅ Verified Credible' : '⚠️ Suspicious Content'}
            </h2>
            
            <div style={{ marginTop: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <strong style={{ color: 'var(--text-muted)' }}>Analysis Certainty</strong>
                <strong>{(result.probability * 100).toFixed(1)}%</strong>
              </div>
              <div className="confidence-bar">
                <div 
                  className="confidence-fill" 
                  style={{ 
                    width: `${result.probability * 100}%`,
                    backgroundColor: result.prediction === 'Real News' ? 'var(--success)' : 'var(--danger)'
                  }}
                ></div>
              </div>
            </div>

            {result.top_words && result.top_words.length > 0 && (
              <div style={{ marginTop: '2rem' }}>
                <h4 style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Linguistic Indicators:</h4>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {result.top_words.map((w, i) => (
                    <span key={i} className={`badge ${w.impact === 'credible' ? 'badge-credible' : 'badge-suspicious'}`} style={{
                      color: w.impact === 'credible' ? '#6ee7b7' : '#fca5a5',
                      borderColor: w.impact === 'credible' ? 'rgba(110, 231, 183, 0.3)' : 'rgba(252, 165, 165, 0.3)',
                      background: 'rgba(255, 255, 255, 0.05)'
                    }}>
                      {w.impact === 'credible' ? '🛡️' : '🚩'} {w.word}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Live News Section */}
        <div className="glass-container" style={{ marginTop: '2rem' }}>
          <h2 style={{ marginTop: 0, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            🇮🇳 India Live News
            {newsLoading && <span className="loader"></span>}
          </h2>

          <div className="category-tabs">
            {categories.map((cat) => (
              <button
                key={cat.id}
                className={`cat-btn ${category === cat.id ? 'active' : ''}`}
                onClick={() => setCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="news-search-bar">
            <input
              type="text"
              placeholder="Search Indian news..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button className="btn" onClick={handleSearch} style={{ padding: '0.75rem 1.25rem' }}>
              🔍 Search
            </button>
          </div>

          <div className="news-list">
            {articles.length > 0 ? (
              articles.map((article, idx) => (
                <div key={idx} className="news-item" onClick={() => handleArticleClick(article)}>
                  <div style={{ display: 'flex', gap: '1.5rem' }}>
                    {article.urlToImage && (
                      <img src={article.urlToImage} alt="" className="news-thumb" />
                    )}
                    <div style={{ flex: 1 }}>
                      <p className="news-source">{article.source}</p>
                      <h3 className="news-title">{article.title}</h3>
                      <p className="news-desc">{article.description}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              !newsLoading && <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No news found.</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
