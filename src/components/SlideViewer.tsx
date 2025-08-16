'use client';

import { useState } from 'react';

interface Slide {
  id: number;
  title: string;
  content: string[];
  speakerNotes: string;
}

interface SlideViewerProps {
  slides: Slide[];
  onBack: () => void;
  transcript: string;
}

export function SlideViewer({ slides, onBack }: SlideViewerProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showNotes, setShowNotes] = useState(false);

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const exportToHTML = async () => {
    try {
      const response = await fetch('/api/export-html', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ slides }),
      });

      if (!response.ok) {
        throw new Error('Export failed');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'presentation.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
      alert('Failed to export presentation');
    }
  };

  const exportToPDF = async () => {
    try {
      const response = await fetch('/api/export-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ slides }),
      });

      if (!response.ok) {
        throw new Error('PDF export failed');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'presentation.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('PDF export error:', error);
      alert('Failed to export PDF');
    }
  };

  const currentSlideData = slides[currentSlide];

  return (
    <div className="bg-white rounded-lg shadow-lg">
      <div className="flex justify-between items-center p-4 border-b">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Upload
        </button>

        <div className="flex items-center gap-4">
          <span className="text-gray-600">
            Slide {currentSlide + 1} of {slides.length}
          </span>
          
          <div className="flex gap-2">
            <button
              onClick={exportToHTML}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors text-sm"
            >
              Export HTML
            </button>
            <button
              onClick={exportToPDF}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors text-sm"
            >
              Export PDF
            </button>
          </div>
        </div>
      </div>

      <div className="flex">
        <div className="flex-1 p-8">
          <div className="bg-gray-50 rounded-lg p-8 min-h-[400px] flex flex-col justify-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
              {currentSlideData.title}
            </h1>
            
            <div className="space-y-4">
              {currentSlideData.content.map((point, index) => (
                <div key={index} className="flex items-start gap-3">
                  <span className="w-2 h-2 bg-indigo-600 rounded-full mt-3 flex-shrink-0"></span>
                  <p className="text-lg text-gray-800 leading-relaxed">{point}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between items-center mt-6">
            <button
              onClick={prevSlide}
              disabled={currentSlide === 0}
              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>

            <div className="flex gap-2">
              {slides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-3 h-3 rounded-full ${
                    index === currentSlide ? 'bg-indigo-600' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={nextSlide}
              disabled={currentSlide === slides.length - 1}
              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </div>

        <div className="w-80 border-l bg-gray-50 p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-gray-800">Speaker Notes</h3>
            <button
              onClick={() => setShowNotes(!showNotes)}
              className="text-sm text-indigo-600 hover:text-indigo-800"
            >
              {showNotes ? 'Hide' : 'Show'}
            </button>
          </div>
          
          {showNotes && (
            <div className="bg-white rounded p-4 border">
              <p className="text-gray-700 text-sm leading-relaxed">
                {currentSlideData.speakerNotes}
              </p>
            </div>
          )}

          <div className="mt-6">
            <h3 className="font-semibold text-gray-800 mb-2">Slide Overview</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-full text-left p-2 rounded text-sm ${
                    index === currentSlide
                      ? 'bg-indigo-100 border border-indigo-300'
                      : 'bg-white border hover:bg-gray-50'
                  }`}
                >
                  <div className="font-medium truncate">{slide.title}</div>
                  <div className="text-gray-500 text-xs">
                    {slide.content.length} points
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}