import React, { useEffect, useState } from 'react';
import { X, ChevronRight, ChevronLeft, Sparkles, LayoutDashboard, PenTool, Briefcase, MessageSquare, CheckCircle } from 'lucide-react';
import { View } from '../types';

interface TourStep {
  title: string;
  description: string;
  view: View;
  icon: React.ElementType;
}

interface OnboardingTourProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: View) => void;
}

const steps: TourStep[] = [
  {
    title: "Welcome to SAR Platform",
    description: "Your new AI-powered command center for digital marketing by SAR INDUSTRIES NETWORK. Let's take a quick tour.",
    view: 'dashboard',
    icon: Sparkles
  },
  {
    title: "Real-time Dashboard",
    description: "Track your KPIs, revenue, and traffic sources in real-time. This overview gives you the pulse of your marketing performance.",
    view: 'dashboard',
    icon: LayoutDashboard
  },
  {
    title: "Content Studio",
    description: "Generate high-converting posts instantly. Just define your topic and tone, and let our Gemini-powered engine handle the copywriting.",
    view: 'content-studio',
    icon: PenTool
  },
  {
    title: "Campaign Planner",
    description: "Need a full strategy? Input your budget and goals to receive a comprehensive marketing roadmap, complete with creative ad concepts.",
    view: 'campaign-planner',
    icon: Briefcase
  },
  {
    title: "SAR Assistant",
    description: "Stuck on an idea? Chat with the SAR Assistant. It's context-aware and ready to help you analyze trends or brainstorm 24/7.",
    view: 'chat-assistant',
    icon: MessageSquare
  }
];

const OnboardingTour: React.FC<OnboardingTourProps> = ({ isOpen, onClose, onNavigate }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      setCurrentStep(0);
    } else {
      setTimeout(() => setIsVisible(false), 300);
    }
  }, [isOpen]);

  // Navigate to the correct view when step changes
  useEffect(() => {
    if (isOpen) {
      onNavigate(steps[currentStep].view);
    }
  }, [currentStep, isOpen, onNavigate]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  if (!isVisible && !isOpen) return null;

  const StepIcon = steps[currentStep].icon;

  return (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-[#020617]/80 backdrop-blur-sm" onClick={onClose} />

      {/* Tour Card */}
      <div className="relative w-full max-w-lg mx-4 transform transition-all duration-300 scale-100">
        <div className="glass-card rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(99,102,241,0.25)] border border-indigo-500/30">
          
          {/* Decorative gradients */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500" />
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl" />

          <div className="relative p-8">
            {/* Header */}
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center shadow-lg">
                  <StepIcon className="w-6 h-6 text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">{steps[currentStep].title}</h2>
                  <span className="text-xs font-medium text-indigo-300/80 uppercase tracking-widest">
                    Step {currentStep + 1} of {steps.length}
                  </span>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="text-slate-500 hover:text-white transition-colors p-1 hover:bg-white/10 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="min-h-[80px] mb-8">
              <p className="text-slate-300 leading-relaxed text-sm md:text-base">
                {steps[currentStep].description}
              </p>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-1 bg-slate-800 rounded-full mb-6 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500 ease-out"
                style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              />
            </div>

            {/* Footer Buttons */}
            <div className="flex justify-between items-center">
              <button 
                onClick={handlePrev}
                disabled={currentStep === 0}
                className={`text-sm font-medium transition-colors flex items-center ${
                  currentStep === 0 ? 'text-slate-600 cursor-not-allowed' : 'text-slate-400 hover:text-white'
                }`}
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Back
              </button>

              <div className="flex gap-3">
                <button 
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
                >
                  Skip Tour
                </button>
                <button 
                  onClick={handleNext}
                  className="group relative px-6 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold shadow-lg shadow-indigo-500/25 hover:bg-indigo-500 hover:scale-105 active:scale-95 transition-all flex items-center overflow-hidden"
                >
                  <span className="relative z-10 flex items-center">
                    {currentStep === steps.length - 1 ? 'Get Started' : 'Next'}
                    {currentStep === steps.length - 1 ? (
                      <CheckCircle className="w-4 h-4 ml-2" />
                    ) : (
                      <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    )}
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-400 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingTour;