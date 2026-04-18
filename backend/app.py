from flask import Flask, render_template
from flask_cors import CORS
from config import Config
from routes.predict import predict_bp
from routes.news import news_bp

def create_app():
    app = Flask(__name__, static_folder='static', template_folder='templates')
    app.config.from_object(Config)
    CORS(app)

    @app.route('/')
    def index():
        return render_template('index.html')

    app.register_blueprint(predict_bp, url_prefix='/api')
    app.register_blueprint(news_bp, url_prefix='/api')

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(host='0.0.0.0', port=app.config['PORT'], debug=app.config['DEBUG'])
