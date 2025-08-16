import { NextRequest, NextResponse } from 'next/server';

interface Slide {
  id: number;
  title: string;
  content: string[];
  speakerNotes: string;
}

export async function POST(request: NextRequest) {
  try {
    const { transcript } = await request.json();
    
    if (!transcript) {
      return NextResponse.json({ error: 'No transcript provided' }, { status: 400 });
    }

    const prompt = `
You are an expert presentation designer. Analyze the following speech transcript and create a polished slide presentation with exactly 5-7 slides.

Transcript: "${transcript}"

Create a JSON response with the following structure:
{
  "slides": [
    {
      "id": 1,
      "title": "Presentation Title",
      "content": ["Main point 1", "Main point 2", "Main point 3"],
      "speakerNotes": "Detailed talking points for this slide..."
    }
  ]
}

Requirements:
1. First slide should be a title slide with the main topic
2. Content slides (3-5 slides) should cover the key points from the transcript
3. Final slide should be a summary or conclusion
4. Each content slide should have 2-4 bullet points maximum
5. Speaker notes should be detailed and include the key talking points for each slide
6. Make the content engaging and professional
7. Ensure the slides flow logically and tell a coherent story

Focus on extracting the most important insights and structuring them in a way that would make an effective presentation.`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY || '',
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-sonnet-20240229',
        max_tokens: 2000,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Anthropic API error:', error);
      return NextResponse.json(
        { error: 'Slide generation failed' },
        { status: response.status }
      );
    }

    const result = await response.json();
    const content = result.content[0].text;
    
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }
      
      const slidesData = JSON.parse(jsonMatch[0]);
      
      if (!slidesData.slides || !Array.isArray(slidesData.slides)) {
        throw new Error('Invalid slides format');
      }

      return NextResponse.json({ slides: slidesData.slides });
    } catch (parseError) {
      console.error('Failed to parse Claude response:', parseError);
      console.error('Raw response:', content);
      
      // Fallback: create basic slides from transcript
      const fallbackSlides: Slide[] = [
        {
          id: 1,
          title: "Presentation Overview",
          content: ["Welcome to this presentation", "Based on your voice input"],
          speakerNotes: "This presentation was generated from your voice recording."
        },
        {
          id: 2,
          title: "Key Points",
          content: [transcript.substring(0, 100) + "..."],
          speakerNotes: transcript
        },
        {
          id: 3,
          title: "Summary",
          content: ["Thank you for your attention"],
          speakerNotes: "Conclude the presentation and invite questions."
        }
      ];
      
      return NextResponse.json({ slides: fallbackSlides });
    }
  } catch (error) {
    console.error('Slide generation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}