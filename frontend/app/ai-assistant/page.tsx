'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getProductImage } from '../../lib/product-images';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

type Suggestion = {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
};

type AssistantResponse = {
  answer: string;
  products: Suggestion[];
};

function isSuggestion(value: unknown): value is Suggestion {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const product = value as Record<string, unknown>;
  return typeof product.id === 'number'
    && typeof product.name === 'string'
    && typeof product.category === 'string'
    && typeof product.description === 'string'
    && typeof product.price === 'number';
}

function isAssistantResponse(value: unknown): value is AssistantResponse {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const response = value as Record<string, unknown>;
  return typeof response.answer === 'string'
    && Array.isArray(response.products)
    && response.products.every(isSuggestion);
}

export default function AI() {
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState<AssistantResponse | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function ask() {
    const message = question.trim();
    if (!message || loading) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        throw new Error(`The assistant request failed (HTTP ${response.status}).`);
      }

      const data: unknown = await response.json();
      if (!isAssistantResponse(data)) {
        throw new Error('The assistant returned an unexpected response. Please try again.');
      }

      setResult(data);
    } catch (requestError) {
      setResult(null);
      setError(requestError instanceof Error
        ? requestError.message
        : 'Unable to reach the shopping assistant. Check that the API is running and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container" style={{ padding: '55px 24px' }}>
      <div style={{ maxWidth: 900, margin: 'auto' }}>
        <p className="muted">AI SHOPPING ASSISTANT</p>
        <h1>What are you shopping for?</h1>
        <p className="muted">Ask naturally. Example: “Find a laptop under ₹60,000 for coding.”</p>

        <div className="card" style={{ padding: 18, marginTop: 25 }}>
          <textarea
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={(event) => {
              if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                void ask();
              }
            }}
            placeholder="Describe what you need..."
            aria-label="Describe what you are shopping for"
            style={{ width: '100%', minHeight: 120, border: 0, outline: 0, fontSize: 18, resize: 'vertical' }}
          />
          <button
            className="btn btn-primary"
            onClick={() => void ask()}
            disabled={loading || !question.trim()}
          >
            {loading ? 'Thinking...' : 'Ask AI'}
          </button>
          <span className="muted" style={{ marginLeft: 12, fontSize: 13 }}>Ctrl+Enter to ask</span>
        </div>

        {error && <p role="alert" style={{ color: '#b42318', marginTop: 18 }}>{error}</p>}

        {result && (
          <section aria-live="polite" style={{ marginTop: 25 }}>
            <div className="card" style={{ padding: 20 }}>
              <b>AI response</b>
              <p>{result.answer}</p>
            </div>
            {result.products.length > 0
              ? <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 14, marginTop: 15 }}>
                  {result.products.map((product) => (
                    <Link href={`/products/${product.id}`} className="card" key={product.id} style={{ overflow: 'hidden' }}>
                      <div style={{ height: 150, position: 'relative', background: '#eef2f2' }}>
                        <Image
                          src={getProductImage(product.category,product.id)}
                          alt={`${product.category} product`}
                          fill
                          sizes="(max-width: 640px) 100vw, 33vw"
                          style={{ objectFit: 'cover' }}
                        />
                      </div>
                      <div style={{ padding: 18 }}>
                        <b>{product.name}</b>
                        <p className="muted">{product.description}</p>
                        <strong>₹{product.price.toLocaleString()}</strong>
                      </div>
                    </Link>
                  ))}
                </div>
              : <p className="muted" style={{ marginTop: 18 }}>No matching products found. Try changing your category or budget.</p>}
          </section>
        )}
      </div>
    </main>
  );
}
