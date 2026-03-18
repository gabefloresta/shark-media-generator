export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY not configured' });
  }

  try {
    const { angles, category } = req.body;
    if (!angles || !category) {
      return res.status(400).json({ error: 'Missing angles or category' });
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        tools: [{ type: 'web_search_20250305', name: 'web_search' }],
        messages: [{
          role: 'user',
          content: `Search TikTok and Facebook Reels for real viral health and wellness videos that match this content angle category: "${category}". Here are example hooks in this category: ${angles.join(', ')}.

Find 4-6 real video URLs from TikTok or Facebook that use similar hooks or angles. Focus on health, wellness, supplements, skincare, hydration, and gut health content.

Return ONLY a JSON array of objects with these fields: title (short description of the video hook/angle), url (the actual TikTok or Facebook video URL), platform (either "tiktok" or "facebook"). No explanation, no markdown, no backticks. Just the raw JSON array.`
        }]
      })
    });

    const data = await response.json();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ error: 'API request failed', details: err.message });
  }
}
