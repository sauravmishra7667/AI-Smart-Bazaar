import re

def shopping_answer(message: str, products: list[dict]) -> dict:
    text = message.lower()
    budget = None
    match = re.search(r'(?:under|below|less than)\s*(?:₹|rs\.?\s*)?([0-9,]+)', text)
    if match:
        budget = float(match.group(1).replace(',', ''))
    candidates = products
    if budget:
        candidates = [p for p in candidates if p['price'] <= budget]
    keywords = []
    for key in ['laptop','mobile','phone','headphone','shoe','running','monitor','home']:
        if key in text:
            keywords.append('footwear' if key in ['shoe','running'] else 'mobiles' if key=='phone' else 'audio' if key=='headphone' else key+'s' if key in ['laptop','monitor'] else key.title())
    if keywords:
        matched = [p for p in candidates if any(k.lower() in p['category'].lower() or k.lower() in p['name'].lower() for k in keywords)]
        if matched:
            candidates = matched
    candidates = sorted(candidates, key=lambda p: (-p['rating'], p['price']))[:5]
    return {
        'answer': f"I found {len(candidates)} matching products based on your request. These results use the current demo catalog; connect a Gemini/OpenAI key for richer natural-language reasoning.",
        'products': candidates,
        'filters': {'budget': budget, 'query': message}
    }
