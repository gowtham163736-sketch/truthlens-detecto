from decouple import config
import os

class Config:
    PORT = config('PORT', default=5000, cast=int)
    DEBUG = config('DEBUG', default=True, cast=bool)
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    MODEL_PATH = os.path.join(BASE_DIR, 'models', 'fake_news_model.pkl')
    VECTORIZER_PATH = os.path.join(BASE_DIR, 'models', 'tfidf_vectorizer.pkl')
    DB_PATH = os.path.join(BASE_DIR, 'history.db')
    SECRET_KEY = config('SECRET_KEY', default='truthlens_dev_key_1234')
    NEWS_API_KEY = config('NEWS_API_KEY', default='')
