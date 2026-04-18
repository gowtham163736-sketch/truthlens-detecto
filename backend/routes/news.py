from flask import Blueprint, request, jsonify
import requests
from bs4 import BeautifulSoup
from config import Config

news_bp = Blueprint('news', __name__)

NEWSDATA_BASE = "https://newsdata.io/api/1"

@news_bp.route('/live', methods=['GET'])
def live_news():
    """Fetch top headlines from NewsData.io"""
    api_key = Config.NEWS_API_KEY
    if not api_key:
        return jsonify({'error': 'NEWS_API_KEY not configured'}), 500

    category = request.args.get('category', 'top')
    country  = request.args.get('country', 'in')
    page_size = int(request.args.get('pageSize', 10))

    # NewsData.io category mapping (their categories differ from NewsAPI)
    category_map = {
        'general':       'top',
        'business':      'business',
        'technology':    'technology',
        'entertainment': 'entertainment',
        'health':        'health',
        'science':       'science',
        'sports':        'sports',
        'top':           'top',
    }
    nd_category = category_map.get(category, 'top')

    try:
        params = {
            'apikey':   api_key,
            'country':  country,
            'language': 'en',
            'size':     page_size,
        }
        if nd_category != 'top':
            params['category'] = nd_category

        resp = requests.get(
            f"{NEWSDATA_BASE}/news",
            params=params,
            timeout=10
        )
        resp.raise_for_status()
        data = resp.json()

        if data.get('status') != 'success':
            return jsonify({'error': data.get('message', 'Unknown error from NewsData.io')}), 500

        articles = []
        for a in data.get('results', []):
            articles.append({
                'title':       a.get('title', ''),
                'description': a.get('description', '') or a.get('content', ''),
                'url':         a.get('link', ''),
                'source':      a.get('source_id', ''),
                'publishedAt': a.get('pubDate', ''),
                'urlToImage':  a.get('image_url', ''),
            })

        return jsonify({'articles': articles, 'totalResults': len(articles)})

    except requests.HTTPError as e:
        try:
            msg = resp.json().get('message', str(e))
        except Exception:
            msg = str(e)
        return jsonify({'error': f'NewsData error: {msg}'}), resp.status_code
    except Exception as e:
        return jsonify({'error': f'Failed to fetch live news: {str(e)}'}), 500


@news_bp.route('/search', methods=['GET'])
def search_news():
    """Full-text search across articles via NewsData.io"""
    api_key = Config.NEWS_API_KEY
    if not api_key:
        return jsonify({'error': 'NEWS_API_KEY not configured'}), 500

    query = request.args.get('q', '')
    if not query:
        return jsonify({'error': 'Query parameter q is required'}), 400

    try:
        resp = requests.get(
            f"{NEWSDATA_BASE}/news",
            params={
                'apikey':   api_key,
                'q':        query,
                'language': 'en',
                'size':     10,
            },
            timeout=10
        )
        resp.raise_for_status()
        data = resp.json()

        if data.get('status') != 'success':
            return jsonify({'error': data.get('message', 'Unknown error from NewsData.io')}), 500

        articles = [
            {
                'title':       a.get('title', ''),
                'description': a.get('description', '') or a.get('content', ''),
                'url':         a.get('link', ''),
                'source':      a.get('source_id', ''),
                'publishedAt': a.get('pubDate', ''),
                'urlToImage':  a.get('image_url', ''),
            }
            for a in data.get('results', [])
        ]

        return jsonify({'articles': articles, 'totalResults': len(articles)})

    except requests.HTTPError as e:
        try:
            msg = resp.json().get('message', str(e))
        except Exception:
            msg = str(e)
        return jsonify({'error': f'NewsData error: {msg}'}), resp.status_code
    except Exception as e:
        return jsonify({'error': f'Search failed: {str(e)}'}), 500


@news_bp.route('/scrape', methods=['POST'])
def scrape():
    """Scrape article body text from a URL"""
    data = request.get_json()
    url = data.get('url')
    if not url:
        return jsonify({'error': 'No URL provided'}), 400

    try:
        response = requests.get(url, timeout=15, headers={'User-Agent': 'Mozilla/5.0'})
        soup = BeautifulSoup(response.content, 'html.parser')

        for tag in soup(["script", "style", "nav", "footer", "header"]):
            tag.decompose()

        # Prefer <article> or <p> tags for cleaner text
        paragraphs = soup.find_all('p')
        if paragraphs:
            text = ' '.join(p.get_text() for p in paragraphs)
        else:
            text = soup.get_text(separator=' ')

        # Collapse whitespace
        text = ' '.join(text.split())
        return jsonify({'text': text[:2000]})

    except Exception as e:
        return jsonify({'error': f'Failed to scrape: {str(e)}'}), 500
