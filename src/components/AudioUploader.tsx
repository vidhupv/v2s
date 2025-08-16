'use client';

import { useState, useRef } from 'react';
import { AudioRecorder } from './AudioRecorder';
import { SlideViewer } from './SlideViewer';

interface Slide {
  id: number;
  title: string;
  content: string[];
  speakerNotes: string;
}

export default function AudioUploader() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [slides, setSlides] = useState<Slide[]>([]);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setRecordedBlob(null);
    }
  };

  const handleRecordingComplete = (blob: Blob) => {
    setRecordedBlob(blob);
    setFile(null);
  };

  const generateSlides = async () => {
    const audioToProcess = file || recordedBlob;
    if (!audioToProcess) return;

    setIsProcessing(true);
    setProcessingStep('Uploading audio...');

    try {
      const formData = new FormData();
      formData.append('audio', audioToProcess, 'audio.wav');

      setProcessingStep('Transcribing speech...');
      const transcribeResponse = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      if (!transcribeResponse.ok) {
        throw new Error('Transcription failed');
      }

      const { transcript } = await transcribeResponse.json();

      setProcessingStep('Generating slides...');
      const slidesResponse = await fetch('/api/generate-slides', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ transcript }),
      });

      if (!slidesResponse.ok) {
        throw new Error('Slide generation failed');
      }

      const { slides: generatedSlides } = await slidesResponse.json();
      setSlides(generatedSlides);
    } catch (error) {
      console.error('Error processing audio:', error);
      alert('Failed to process audio. Please try again.');
    } finally {
      setIsProcessing(false);
      setProcessingStep('');
    }
  };

  const clearAll = () => {
    setFile(null);
    setRecordedBlob(null);
    setSlides([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (slides.length > 0) {
    return (
      <SlideViewer 
        slides={slides} 
        onBack={() => setSlides([])}
        transcript=""
      />
    );
  }

  return (
    <div className="bg-white border border-gray-100 rounded-3xl p-10 shadow-sm">
      <div className="space-y-8">
        <div className="text-center">
          <h2 className="text-2xl font-medium text-gray-900 mb-3">
            Ready to create your presentation?
          </h2>
          <p className="text-gray-500 text-lg">
            Upload an audio file or record directly • Max 3 minutes
          </p>
        </div>

        {isProcessing ? (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-black rounded-full mb-6">
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
            <p className="text-xl text-gray-900 font-medium">{processingStep}</p>
            <p className="text-gray-500 mt-2">This may take a moment...</p>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900">Upload File</h3>
                </div>
                <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center hover:border-gray-300 transition-colors group cursor-pointer">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="audio/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="audio-upload"
                  />
                  <label htmlFor="audio-upload" className="cursor-pointer block">
                    <div className="w-12 h-12 mx-auto text-gray-400 mb-4 group-hover:text-gray-600 transition-colors">
                      <svg fill="currentColor" viewBox="0 0 24 24">
                        <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
                      </svg>
                    </div>
                    <p className="text-gray-600 font-medium mb-1">
                      Drop your audio file here
                    </p>
                    <p className="text-gray-400 text-sm">
                      or click to browse
                    </p>
                  </label>
                </div>
                {file && (
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-gray-900 font-medium">{file.name}</p>
                        <p className="text-gray-500 text-sm">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C13.1 2 14 2.9 14 4V12C14 13.1 13.1 14 12 14C10.9 14 10 13.1 10 12V4C10 2.9 10.9 2 12 2ZM19 10V12C19 15.87 15.87 19 12 19C8.13 19 5 15.87 5 12V10H7V12C7 14.76 9.24 17 12 17C14.76 17 17 14.76 17 12V10H19ZM12 21V23H8V21H16V23H12Z"/>
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900">Record Audio</h3>
                </div>
                <AudioRecorder onRecordingComplete={handleRecordingComplete} />
                {recordedBlob && (
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-gray-900 font-medium">Recording complete!</p>
                        <p className="text-gray-500 text-sm">{(recordedBlob.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-4 justify-center pt-8">
              <button
                onClick={generateSlides}
                disabled={!file && !recordedBlob}
                className="px-8 py-4 bg-black text-white rounded-2xl hover:bg-gray-800 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed font-medium transition-all transform hover:scale-105 disabled:hover:scale-100 shadow-lg disabled:shadow-none"
              >
                Generate Presentation
              </button>
              
              {(file || recordedBlob) && (
                <button
                  onClick={clearAll}
                  className="px-8 py-4 bg-white border border-gray-200 text-gray-700 rounded-2xl hover:bg-gray-50 font-medium transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}