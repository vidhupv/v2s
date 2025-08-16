import { NextRequest, NextResponse } from 'next/server';
import puppeteer from 'puppeteer';

interface Slide {
  id: number;
  title: string;
  content: string[];
  speakerNotes: string;
}

export async function POST(request: NextRequest) {
  try {
    const { slides }: { slides: Slide[] } = await request.json();
    
    if (!slides || !Array.isArray(slides)) {
      return NextResponse.json({ error: 'Invalid slides data' }, { status: 400 });
    }

    const html = generatePDFHTML(slides);
    
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    
    const pdf = await page.pdf({
      format: 'A4',
      landscape: true,
      printBackground: true,
      margin: {
        top: '20px',
        bottom: '20px',
        left: '20px',
        right: '20px',
      },
    });
    
    await browser.close();
    
    return new NextResponse(Buffer.from(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="presentation.pdf"',
      },
    });
  } catch (error) {
    console.error('PDF export error:', error);
    return NextResponse.json(
      { error: 'PDF export failed' },
      { status: 500 }
    );
  }
}

function generatePDFHTML(slides: Slide[]): string {
  const slideHtml = slides
    .map(
      (slide, index) => `
    <div class="slide-page" ${index < slides.length - 1 ? 'style="page-break-after: always;"' : ''}>
      <div class="slide-container">
        <h1 class="slide-title">${slide.title}</h1>
        <div class="slide-content">
          ${slide.content
            .map(point => `<div class="bullet-point">• ${point}</div>`)
            .join('')}
        </div>
        <div class="slide-footer">
          <span class="slide-number">Slide ${index + 1} of ${slides.length}</span>
        </div>
      </div>
      
      ${slide.speakerNotes ? `
      <div class="speaker-notes-page" style="page-break-after: always;">
        <h2 class="notes-title">Speaker Notes - Slide ${index + 1}</h2>
        <h3 class="notes-slide-title">${slide.title}</h3>
        <div class="notes-content">
          ${slide.speakerNotes}
        </div>
        <div class="slide-footer">
          <span class="slide-number">Notes ${index + 1} of ${slides.length}</span>
        </div>
      </div>
      ` : ''}
    </div>`
    )
    .join('');

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Voice-Generated Presentation</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
        }
        
        .slide-page {
            width: 100%;
            height: 100vh;
            display: flex;
            flex-direction: column;
            position: relative;
        }
        
        .slide-container {
            flex: 1;
            padding: 60px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            display: flex;
            flex-direction: column;
            justify-content: center;
        }
        
        .slide-title {
            font-size: 3rem;
            font-weight: 700;
            margin-bottom: 40px;
            text-align: center;
            line-height: 1.2;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
        }
        
        .slide-content {
            font-size: 1.5rem;
            line-height: 1.8;
            max-width: 800px;
            margin: 0 auto;
        }
        
        .bullet-point {
            margin: 20px 0;
            padding-left: 30px;
            position: relative;
        }
        
        .bullet-point::before {
            content: '';
            position: absolute;
            left: 0;
            top: 50%;
            transform: translateY(-50%);
            width: 8px;
            height: 8px;
            background: rgba(255, 255, 255, 0.9);
            border-radius: 50%;
        }
        
        .slide-footer {
            position: absolute;
            bottom: 20px;
            right: 40px;
        }
        
        .slide-number {
            font-size: 14px;
            opacity: 0.8;
        }
        
        .speaker-notes-page {
            width: 100%;
            height: 100vh;
            padding: 60px;
            background: #f8f9fa;
            display: flex;
            flex-direction: column;
        }
        
        .notes-title {
            font-size: 2rem;
            color: #2d3748;
            margin-bottom: 20px;
            text-align: center;
            border-bottom: 2px solid #667eea;
            padding-bottom: 10px;
        }
        
        .notes-slide-title {
            font-size: 1.5rem;
            color: #4a5568;
            margin-bottom: 30px;
            text-align: center;
            font-style: italic;
        }
        
        .notes-content {
            flex: 1;
            font-size: 1.1rem;
            line-height: 1.8;
            color: #2d3748;
            text-align: justify;
            padding: 20px;
            background: white;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }
        
        @media print {
            body {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
        }
    </style>
</head>
<body>
    ${slideHtml}
</body>
</html>`;
}