import React, { useState } from 'react';
import axios from 'axios';

function App() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/search', { query });
      setResults(res.data);
    } catch (error) {
      console.error('Search error:', error);
      alert('Erreur lors de la recherche. Voir la console.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app" style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>🛍️ AI-Powered Product Search</h1>
      <div style={{ display: 'flex', marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Try: 'running shoes under $100 with good reviews'"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          style={{ flex: 1, padding: '10px', fontSize: '16px' }}
        />
        <button
          onClick={handleSearch}
          disabled={loading}
          style={{ 
            marginLeft: '10px', 
            padding: '10px 20px',
            background: loading ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>

      {results.length > 0 ? (
        <div className="results">
          {results.map((product) => (
            <div 
              key={product.id}
              style={{ 
                padding: '15px', 
                border: '1px solid #ddd', 
                borderRadius: '8px', 
                marginBottom: '10px',
                background: '#f9f9f9'
              }}
            >
              <h3 style={{ margin: '0 0 5px 0' }}>{product.name}</h3>
              <p style={{ margin: '5px 0', color: '#007bff' }}>
                <strong>${product.price.toFixed(2)}</strong> | ⭐ {product.rating} | {product.category}
              </p>
              <p style={{ margin: '5px 0' }}>{product.description}</p>
            </div>
          ))}
        </div>
      ) : (
        <p style={{ color: '#666' }}>
          {loading ? 'Loading...' : 'No results found. Try a natural language query!'}
        </p>
      )}
    </div>
  );
}

export default App;