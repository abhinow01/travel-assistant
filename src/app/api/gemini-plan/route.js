// import { GoogleGenerativeAI } from "@google/generative-ai";
import { GoogleGenAI } from "@google/genai";
const ai = new GoogleGenAI({});
// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Gemini API Route
 * Generates intelligent trip plans with rankings, recommendations, and metadata
 */
export async function POST(req) {
  try {
    const { destination, duration, interests, budget } = await req.json();
    
    // const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
    
    const prompt = `You are an expert travel planner AI. Generate a comprehensive trip plan for ${destination} for ${duration} days.

User preferences:
- Interests: ${interests.join(', ') || 'general tourism'}
- Budget level: ${budget}

Provide a JSON response with this EXACT structure (no markdown, just pure JSON):

{
  "destination": {
    "name": "${destination}",
    "coordinates": { "lat": <number>, "lng": <number> },
    "cityCenter": { "name": "<string>", "lat": <number>, "lng": <number> },
    "airport": { 
      "code": "<string>", 
      "name": "<string>",
      "lat": <number>, 
      "lng": <number> 
    }
  },
  "bestTimeToVisit": {
    "months": ["<month1>", "<month2>"],
    "reason": "<why these months are best>",
    "avoid": ["<month1>"],
    "avoidReason": "<why to avoid>"
  },
  "gettingAround": {
    "recommended": "<primary transport method>",
    "alternatives": ["<option1>", "<option2>"],
    "cost": "<daily budget estimate>",
    "tips": "<useful transport tips>"
  },
  "recommendations": {
    "mustSee": [
      {
        "name": "<place name>",
        "why": "<reason it's recommended>",
        "priority": "high",
        "duration": "<visit duration>",
        "bestTime": "<best time of day>",
        "aiScore": <0-100>,
        "category": "attraction",
        "tips": "<insider tips>"
      }
    ],
    "nearAirport": [
      {
        "name": "<place name>",
        "distance": "<km from airport>",
        "why": "<good for arrival/departure>",
        "aiScore": <0-100>
      }
    ],
    "food": [
      {
        "name": "<restaurant/dish>",
        "type": "local|street|fine_dining|cafe",
        "specialty": "<what to try>",
        "priceRange": "$|$$|$$$|$$$$",
        "aiScore": <0-100>,
        "location": "<area name>"
      }
    ],
    "activities": [
      {
        "name": "<activity>",
        "type": "adventure|cultural|relaxation|nightlife",
        "duration": "<time needed>",
        "aiScore": <0-100>,
        "bestFor": "<who should do this>"
      }
    ]
  },
  "dayByDayPlan": [
    {
      "day": 1,
      "theme": "<day theme>",
      "morning": "<activity/place>",
      "afternoon": "<activity/place>",
      "evening": "<activity/place>",
      "meals": {
        "breakfast": "<recommendation>",
        "lunch": "<recommendation>",
        "dinner": "<recommendation>"
      },
      "tips": "<day-specific tips>"
    }
  ],
  "practicalInfo": {
    "currency": "<currency code>",
    "language": "<primary language>",
    "timeZone": "<timezone>",
    "voltage": "<voltage/plug type>",
    "emergencyNumber": "<emergency contact>"
  }
}

Important:
- Give honest AI scores (0-100) based on popularity, uniqueness, and relevance to user interests
- Rank all recommendations by aiScore
- Include specific names of places, restaurants, activities
- Provide practical, actionable advice
- Consider the budget level when recommending places
- Return ONLY valid JSON, no markdown formatting
`;

    const result = await ai.models.generateContent({model:"gemini-3-flash-preview",contents:prompt});
    console.log(result.candidates[0].content , ":result")
    const  text = result.candidates[0].content.parts[0].text
    
    // Clean up response - remove markdown code blocks if present
const cleaned = text
.replace(/```json/g, "")
.replace(/```/g, "")
.trim();


// Parse JSON
const tripPlan = JSON.parse(cleaned);        
    return Response.json({
      success: true, 
      data: tripPlan
    });
    
  } catch (error) {
    console.error('Gemini API error:', error);
    
    return Response.json({
      success: false,
      error: error.message || 'Failed to generate trip plan',
      details: error.toString()
    }, { status: 500 });
  }
}