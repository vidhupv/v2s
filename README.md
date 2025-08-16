# Voice-to-Slide Generator

Transform your 3-minute voice recording into a polished slide presentation with AI-powered transcription and slide generation.

## Features

- 🎙️ **Audio Recording/Upload**: Record directly in-browser or upload audio files (MP3, WAV, M4A)
- 🎯 **Smart Transcription**: OpenAI Whisper API for accurate speech-to-text conversion
- 🧠 **AI Slide Generation**: Claude AI creates structured, professional slides from your transcript
- 📊 **Interactive Presentation**: Full-featured slide viewer with navigation and speaker notes
- 📄 **Multiple Export Options**: Export as interactive HTML or print-ready PDF
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile devices

## Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS
- **Backend**: Next.js API Routes
- **AI Services**: OpenAI Whisper API, Anthropic Claude API
- **Export**: Puppeteer for PDF generation
- **Deployment**: Vercel-ready

## Getting Started

### Prerequisites

- Node.js 18+ installed
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))
- Anthropic Claude API key ([Get one here](https://console.anthropic.com/))

### Installation

1. Clone and navigate to the project:
   ```bash
   cd v2s
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` and add your API keys:
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   ANTHROPIC_API_KEY=your_anthropic_api_key_here
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## How It Works

1. **Record or Upload**: Use the built-in recorder or upload an audio file (max 3 minutes)
2. **Transcription**: OpenAI Whisper converts your speech to text
3. **Slide Generation**: Claude AI analyzes the transcript and creates 5-7 structured slides
4. **Review & Edit**: Preview your slides with speaker notes
5. **Export**: Download as interactive HTML or PDF

## API Endpoints

- `POST /api/transcribe` - Convert audio to text using OpenAI Whisper
- `POST /api/generate-slides` - Generate slides from transcript using Claude
- `POST /api/export-html` - Export presentation as HTML
- `POST /api/export-pdf` - Export presentation as PDF

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Environment Variables for Production

```
OPENAI_API_KEY=your_openai_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key
```

## Usage Tips

- **Audio Quality**: Use a quiet environment and speak clearly for best transcription results
- **Content Structure**: Organize your speech with clear introduction, main points, and conclusion
- **Duration**: Keep recordings under 3 minutes for optimal processing
- **Browser Support**: Chrome/Edge recommended for audio recording functionality

## Troubleshooting

### Common Issues

1. **Microphone not working**: Check browser permissions for microphone access
2. **Large file uploads**: Ensure audio files are under 25MB (Vercel limit)
3. **API errors**: Verify your API keys are correctly set in environment variables
4. **PDF export issues**: Puppeteer may need additional dependencies in production

### Browser Compatibility

- ✅ Chrome 60+
- ✅ Firefox 60+
- ✅ Safari 12+
- ✅ Edge 79+

## License

MIT License - feel free to use for personal and commercial projects.

---

Built with ❤️ using Next.js, OpenAI, and Anthropic Claude
