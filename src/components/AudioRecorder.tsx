'use client';

import { useState, useRef } from 'react';

interface AudioRecorderProps {
  onRecordingComplete: (blob: Blob) => void;
}

export function AudioRecorder({ onRecordingComplete }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      
      const audioChunks: Blob[] = [];
      
      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };
      
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        onRecordingComplete(audioBlob);
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      
      // Start timer (max 3 minutes = 180 seconds)
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => {
          const newTime = prev + 1;
          if (newTime >= 180) { // 3 minutes max
            stopRecording();
            return 180;
          }
          return newTime;
        });
      }, 1000);
      
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Unable to access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const clearRecording = () => {
    setAudioUrl(null);
    setRecordingTime(0);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
  };

  return (
    <div className="border border-gray-100 rounded-2xl p-8 bg-gray-50">
      <div className="text-center space-y-6">
        {!audioUrl && (
          <>
            <div className="w-20 h-20 mx-auto rounded-full bg-white border-2 border-gray-200 flex items-center justify-center shadow-sm">
              {isRecording ? (
                <div className="w-6 h-6 bg-red-500 rounded-full animate-pulse"></div>
              ) : (
                <svg className="w-8 h-8 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C13.1 2 14 2.9 14 4V12C14 13.1 13.1 14 12 14C10.9 14 10 13.1 10 12V4C10 2.9 10.9 2 12 2Z"/>
                </svg>
              )}
            </div>
            
            {isRecording ? (
              <>
                <div className="space-y-3">
                  <p className="text-red-600 font-medium text-lg">Recording in progress</p>
                  <div className="bg-white rounded-xl p-4 border border-gray-200">
                    <p className="text-2xl font-mono text-gray-900">{formatTime(recordingTime)}</p>
                    <p className="text-gray-500 text-sm">/ 3:00 max</p>
                  </div>
                </div>
                <button
                  onClick={stopRecording}
                  className="px-8 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors font-medium shadow-sm"
                >
                  Stop Recording
                </button>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <p className="text-gray-900 font-medium text-lg">Ready to record</p>
                  <p className="text-gray-500 text-sm">Click to start your 3-minute presentation</p>
                </div>
                <button
                  onClick={startRecording}
                  className="px-8 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all font-medium shadow-sm transform hover:scale-105"
                >
                  Start Recording
                </button>
              </>
            )}
          </>
        )}

        {audioUrl && (
          <div className="space-y-6">
            <div className="w-20 h-20 mx-auto rounded-full bg-green-100 border-2 border-green-200 flex items-center justify-center">
              <svg className="w-10 h-10 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="space-y-2">
              <p className="text-green-600 font-medium text-lg">Recording Complete!</p>
              <p className="text-gray-500">Duration: {formatTime(recordingTime)}</p>
            </div>
            
            <div className="bg-white rounded-xl p-4 border border-gray-200">
              <audio controls className="w-full">
                <source src={audioUrl} type="audio/wav" />
                Your browser does not support the audio element.
              </audio>
            </div>
            
            <div className="flex gap-3 justify-center">
              <button
                onClick={startRecording}
                className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors font-medium"
              >
                Record Again
              </button>
              <button
                onClick={clearRecording}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors font-medium"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}