export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // CORS headers — restrict to your own domain in production
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  const { level, freq, event, session, week, totalWeeks, isTaper } = req.body;

  if (!level || !session) {
    return res.status(400).json({ error: 'Missing required fields: level, session' });
  }

  const taperStart = Math.max(totalWeeks - 2, 1);
  const isTaperWeek = isTaper || (totalWeeks > 0 && week >= taperStart && totalWeeks > 3);
  const weeksToRace = totalWeeks > 0 ? totalWeeks - week + 1 : null;

  const prompt = `You are an expert swim coach. Generate a detailed swim workout with this exact JSON structure (respond with ONLY valid JSON, no markdown):

{
  "title": "workout title",
  "totalDistance": number (in meters),
  "duration": number (in minutes),
  "intensity": "Easy/Moderate/Hard",
  "isTaper": boolean,
  "taperNote": "note if taper (empty string if not)",
  "sets": [
    {
      "phase": "Warm-up|Main Set|Cool-down|Drill Set|Speed Set",
      "reps": number,
      "distance": number,
      "stroke": "Freestyle|Backstroke|Breaststroke|Butterfly|IM|Choice",
      "rest": "rest interval e.g. :20s or 1min",
      "effort": "Easy|Moderate|Hard|Sprint|Drill",
      "notes": "coaching cue or tip"
    }
  ]
}

Parameters:
- Swimmer level: ${level}
- Sessions per week: ${freq}
- Session type: ${session}
- Goal event: ${event === 'none' ? 'General fitness, no race goal' : event}
${event !== 'none' ? `- Training week: ${week} of ${totalWeeks}` : ''}
${isTaperWeek ? `- THIS IS A TAPER WEEK (${weeksToRace} week${weeksToRace === 1 ? '' : 's'} to race): Significantly reduce volume (40-60%), keep short fast efforts, maintain race pace work` : ''}
${event !== 'none' && !isTaperWeek ? `- Weeks until race: ${weeksToRace} — periodise appropriately` : ''}

Generate ${level === 'beginner' ? '1000-1500m' : level === 'intermediate' ? '2000-3000m' : '3000-5000m'} total.
Include 4-7 sets. Make it specific, practical, and motivating. Use realistic swim intervals and rest periods.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('Anthropic API error:', err);
      return res.status(502).json({ error: 'Upstream API error' });
    }

    const data = await response.json();
    const text = data.content.map(b => b.text || '').join('');
    const clean = text.replace(/```json|```/g, '').trim();
    const workout = JSON.parse(clean);

    return res.status(200).json(workout);
  } catch (err) {
    console.error('Handler error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
