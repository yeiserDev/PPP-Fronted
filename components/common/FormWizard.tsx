'use client';

import { ReactNode } from 'react';
import { Check } from 'lucide-react';

interface Step {
  id: number;
  title: string;
  description: string;
  icon?: ReactNode;
}

interface FormWizardProps {
  steps: Step[];
  currentStep: number;
  children: ReactNode;
  onNext?: () => void;
  onPrev?: () => void;
  onSubmit?: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
  canGoNext: boolean;
  isSubmitting?: boolean;
  submitLabel?: string;
}

export default function FormWizard({
  steps,
  currentStep,
  children,
  onNext,
  onPrev,
  onSubmit,
  isFirstStep,
  isLastStep,
  canGoNext,
  isSubmitting = false,
  submitLabel = 'Enviar',
}: FormWizardProps) {
  return (
    <div className="space-y-8">
      {/* Stepper Header */}
      <div className="relative">
        {/* Progress Bar Background */}
        <div className="absolute top-6 left-0 right-0 h-1 bg-gray-200 rounded-full" />

        {/* Progress Bar Fill */}
        <div
          className="absolute top-6 left-0 h-1 bg-gradient-to-r from-[#003465] to-[#f4a301] rounded-full transition-all duration-500 ease-out"
          style={{ width: `${((currentStep) / (steps.length - 1)) * 100}%` }}
        />

        {/* Steps */}
        <div className="relative flex justify-between">
          {steps.map((step, index) => {
            const isActive = index === currentStep;
            const isCompleted = index < currentStep;
            const isFuture = index > currentStep;

            return (
              <div key={step.id} className="flex flex-col items-center">
                {/* Circle */}
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-300 relative z-10 ${
                    isCompleted
                      ? 'bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-lg scale-100'
                      : isActive
                      ? 'bg-gradient-to-br from-[#003465] to-[#004a8f] text-white shadow-xl scale-110 ring-4 ring-[#003465]/20'
                      : 'bg-gray-200 text-gray-400 scale-90'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-6 h-6" />
                  ) : (
                    <span>{step.id}</span>
                  )}
                </div>

                {/* Label */}
                <div className="mt-3 text-center max-w-[140px]">
                  <p
                    className={`font-semibold text-sm transition-colors ${
                      isActive
                        ? 'text-[#003465]'
                        : isCompleted
                        ? 'text-emerald-600'
                        : 'text-gray-400'
                    }`}
                  >
                    {step.title}
                  </p>
                  <p
                    className={`text-xs mt-0.5 transition-colors ${
                      isActive
                        ? 'text-gray-600'
                        : isCompleted
                        ? 'text-emerald-500'
                        : 'text-gray-400'
                    }`}
                  >
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Content Area */}
      <div className="min-h-[500px]">{children}</div>

      {/* Navigation Buttons */}
      <div className="sticky bottom-6 bg-white border-2 border-gray-200 rounded-2xl shadow-2xl p-6">
        <div className="flex items-center justify-between gap-4">
          {/* Step Info */}
          <div className="hidden md:flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#003465]/10 flex items-center justify-center">
              <span className="text-[#003465] font-bold">
                {currentStep + 1}/{steps.length}
              </span>
            </div>
            <div>
              <p className="font-semibold text-gray-900">
                {steps[currentStep].title}
              </p>
              <p className="text-sm text-gray-500">
                {steps[currentStep].description}
              </p>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            {!isFirstStep && (
              <button
                type="button"
                onClick={onPrev}
                disabled={isSubmitting}
                className="flex-1 md:flex-none px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-all disabled:opacity-50 hover:scale-105 active:scale-95"
              >
                Anterior
              </button>
            )}

            {!isLastStep ? (
              <button
                type="button"
                onClick={onNext}
                disabled={!canGoNext || isSubmitting}
                className="flex-1 md:flex-none px-8 py-3 bg-gradient-to-r from-[#003465] to-[#004a8f] hover:from-[#004080] hover:to-[#0052a3] text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
              >
                Siguiente
              </button>
            ) : (
              <button
                type="button"
                onClick={onSubmit}
                disabled={!canGoNext || isSubmitting}
                className="flex-1 md:flex-none px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Enviando...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-5 h-5" />
                    <span>{submitLabel}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
