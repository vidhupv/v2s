import { NextRequest, NextResponse } from 'next/server';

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

    const html = generatePresentationHTML(slides);
    
    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
        'Content-Disposition': 'attachment; filename="presentation.html"',
      },
    });
  } catch (error) {
    console.error('HTML export error:', error);
    return NextResponse.json(
      { error: 'Export failed' },
      { status: 500 }
    );
  }
}

function generatePresentationHTML(slides: Slide[]): string {
  const slideHtml = slides
    .map(
      (slide, index) => `
    <section class="slide ${index === 0 ? 'active' : ''}" data-slide="${index}">
      <div class="slide-content">
        <h1 class="slide-title">${slide.title}</h1>
        <div class="slide-body">
          ${slide.content
            .map(point => `<div class="bullet-point">• ${point}</div>`)
            .join('')}
        </div>
      </div>
      <div class="speaker-notes" style="display: none;">
        <h3>Speaker Notes:</h3>
        <p>${slide.speakerNotes}</p>
      </div>
    </section>`
    )
    .join('');

  const slideNavigation = slides
    .map(
      (_, index) => `
    <button class="nav-dot ${index === 0 ? 'active' : ''}" onclick="goToSlide(${index})">
      ${index + 1}
    </button>`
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
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            overflow: hidden;
            height: 100vh;
        }
        
        .presentation-container {
            width: 100%;
            height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
        }
        
        .slide {
            display: none;
            width: 90%;
            max-width: 1000px;
            height: 80vh;
            background: white;
            border-radius: 20px;
            padding: 60px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            position: relative;
            animation: slideIn 0.5s ease-in-out;
        }
        
        .slide.active {
            display: block;
        }
        
        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        .slide-content {
            height: 100%;
            display: flex;
            flex-direction: column;
            justify-content: center;
        }
        
        .slide-title {
            font-size: 3rem;
            font-weight: 700;
            color: #2d3748;
            margin-bottom: 40px;
            text-align: center;
            line-height: 1.2;
        }
        
        .slide-body {
            font-size: 1.5rem;
            color: #4a5568;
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
            background: #667eea;
            border-radius: 50%;
        }
        
        .controls {
            position: fixed;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%);
            display: flex;
            gap: 20px;
            align-items: center;
        }
        
        .nav-button {
            padding: 12px 24px;
            background: rgba(255, 255, 255, 0.9);
            border: none;
            border-radius: 50px;
            cursor: pointer;
            font-size: 16px;
            font-weight: 600;
            color: #2d3748;
            transition: all 0.3s ease;
        }
        
        .nav-button:hover:not(:disabled) {
            background: white;
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
        }
        
        .nav-button:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }
        
        .slide-counter {
            background: rgba(255, 255, 255, 0.9);
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: 600;
            color: #2d3748;
        }
        
        .nav-dots {
            display: flex;
            gap: 10px;
        }
        
        .nav-dot {
            width: 12px;
            height: 12px;
            border-radius: 50%;
            border: none;
            background: rgba(255, 255, 255, 0.5);
            cursor: pointer;
            transition: all 0.3s ease;
            font-size: 0;
        }
        
        .nav-dot.active,
        .nav-dot:hover {
            background: white;
            transform: scale(1.3);
        }
        
        .speaker-notes {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: #f7fafc;
            padding: 20px;
            border-radius: 0 0 20px 20px;
            margin-top: 10px;
            border: 1px solid #e2e8f0;
        }
        
        .notes-toggle {
            position: absolute;
            top: 20px;
            right: 20px;
            padding: 8px 16px;
            background: #667eea;
            color: white;
            border: none;
            border-radius: 20px;
            cursor: pointer;
            font-size: 14px;
            transition: all 0.3s ease;
        }
        
        .notes-toggle:hover {
            background: #5a67d8;
            transform: translateY(-1px);
        }
        
        .fullscreen-btn {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 10px;
            background: rgba(255, 255, 255, 0.9);
            border: none;
            border-radius: 10px;
            cursor: pointer;
            font-size: 16px;
            transition: all 0.3s ease;
        }
        
        .fullscreen-btn:hover {
            background: white;
            transform: scale(1.1);
        }
        
        @media (max-width: 768px) {
            .slide {
                width: 95%;
                padding: 40px 20px;
            }
            
            .slide-title {
                font-size: 2rem;
                margin-bottom: 30px;
            }
            
            .slide-body {
                font-size: 1.2rem;
            }
            
            .controls {
                flex-direction: column;
                gap: 15px;
            }
        }
    </style>
</head>
<body>
    <div class="presentation-container">
        ${slideHtml}
        
        <button class="fullscreen-btn" onclick="toggleFullscreen()">⛶</button>
        
        <div class="controls">
            <button class="nav-button" id="prevBtn" onclick="previousSlide()">← Previous</button>
            <div class="slide-counter">
                <span id="currentSlide">1</span> / <span id="totalSlides">${slides.length}</span>
            </div>
            <button class="nav-button" id="nextBtn" onclick="nextSlide()">Next →</button>
        </div>
        
        <div class="nav-dots" style="position: fixed; bottom: 100px; left: 50%; transform: translateX(-50%);">
            ${slideNavigation}
        </div>
    </div>

    <script>
        let currentSlideIndex = 0;
        const totalSlides = ${slides.length};
        
        function updateSlide() {
            const slides = document.querySelectorAll('.slide');
            const dots = document.querySelectorAll('.nav-dot');
            
            slides.forEach((slide, index) => {
                slide.classList.toggle('active', index === currentSlideIndex);
            });
            
            dots.forEach((dot, index) => {
                dot.classList.toggle('active', index === currentSlideIndex);
            });
            
            document.getElementById('currentSlide').textContent = currentSlideIndex + 1;
            document.getElementById('prevBtn').disabled = currentSlideIndex === 0;
            document.getElementById('nextBtn').disabled = currentSlideIndex === totalSlides - 1;
        }
        
        function nextSlide() {
            if (currentSlideIndex < totalSlides - 1) {
                currentSlideIndex++;
                updateSlide();
            }
        }
        
        function previousSlide() {
            if (currentSlideIndex > 0) {
                currentSlideIndex--;
                updateSlide();
            }
        }
        
        function goToSlide(index) {
            currentSlideIndex = index;
            updateSlide();
        }
        
        function toggleFullscreen() {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen();
            } else {
                document.exitFullscreen();
            }
        }
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight' || e.key === ' ') {
                e.preventDefault();
                nextSlide();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                previousSlide();
            } else if (e.key === 'Escape') {
                if (document.fullscreenElement) {
                    document.exitFullscreen();
                }
            } else if (e.key === 'f' || e.key === 'F11') {
                e.preventDefault();
                toggleFullscreen();
            }
        });
        
        // Initialize
        updateSlide();
        
        // Auto-advance (optional)
        // setInterval(nextSlide, 10000); // Advance every 10 seconds
    </script>
</body>
</html>`;
}