from flask import Flask, request, jsonify
from flask_cors import CORS
import json

app = Flask(__name__)
CORS(app)

with open('products.json') as f:
    products = json.load(f)

def parse_query(query):
    """Parse manuel sans OpenAI pour les tests"""
    query = query.lower()
    filters = {
        "keywords": [],
        "max_price": None,
        "min_rating": None,
        "category": None
    }

    # Détection du prix (ex: "under 100" ou "under $100")
    if "under" in query:
        price_part = query.split("under")[1].strip()
        price_str = ''.join(c for c in price_part if c.isdigit())
        if price_str:
            filters["max_price"] = float(price_str)

    # Détection des notes (ex: "good reviews" = 4.5+)
    if "good reviews" in query or "great reviews" in query:
        filters["min_rating"] = 4.5
    elif "excellent reviews" in query:
        filters["min_rating"] = 4.8

    # Détection des mots-clés (ex: "running shoes")
    excluded_words = {"under", "good", "reviews", "with", "great", "excellent", "$"}
    filters["keywords"] = [word for word in query.split() if word not in excluded_words]

    return filters

@app.route('/api/search', methods=['POST'])
def search():
    query = request.json.get('query', '')
    filters = parse_query(query)
    
    results = []
    for product in products:
        match = True

        # Filtre par prix
        if filters["max_price"] is not None and product["price"] > filters["max_price"]:
            match = False

        # Filtre par note
        if filters["min_rating"] is not None and product["rating"] < filters["min_rating"]:
            match = False

        # Filtre par mots-clés (nom ou description)
        if filters["keywords"]:
            product_text = f"{product['name']} {product['description']}".lower()
            if not any(keyword in product_text for keyword in filters["keywords"]):
                match = False

        if match:
            results.append(product)

    return jsonify(results)

if __name__ == '__main__':
    app.run(debug=True)