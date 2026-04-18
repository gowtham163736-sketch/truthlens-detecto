import pickle
from config import Config

model = None
vectorizer = None

def load_models():
    global model, vectorizer
    if model is None or vectorizer is None:
        try:
            with open(Config.MODEL_PATH, 'rb') as f:
                model = pickle.load(f)
            with open(Config.VECTORIZER_PATH, 'rb') as f:
                vectorizer = pickle.load(f)
        except Exception as e:
            print(f"Error loading models: {e}")

def predict_text(text):
    load_models()
    if not model or not vectorizer:
        raise Exception("Models not loaded")
        
    vectorized_text = vectorizer.transform([text])
    prediction_val = model.predict(vectorized_text)[0]
    probability_val = max(model.predict_proba(vectorized_text)[0])
    
    result = "Real News" if prediction_val == 1 else "Fake News"
    prob_float = float(probability_val)
    
    top_words = []
    try:
        coef = getattr(model.coef_, "toarray", lambda: model.coef_)()[0]
        feature_indices = vectorized_text.indices
        feature_names = vectorizer.get_feature_names_out()
        
        word_weights = [(coef[idx], feature_names[idx]) for idx in feature_indices]
        word_weights.sort(key=lambda x: abs(x[0]), reverse=True)
        top_words = [{'word': w, 'impact': 'credible' if wt > 0 else 'suspicious'} for wt, w in word_weights[:8]]
    except Exception:
        pass
        
    return {
        'prediction': result,
        'probability': prob_float,
        'top_words': top_words
    }
