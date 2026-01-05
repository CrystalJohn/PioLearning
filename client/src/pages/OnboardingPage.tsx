import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Check, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { useUser, Language, Level, Goal } from '@/contexts/UserContext';
import { languageConfig, levelConfig, goalConfig } from '@/lib/data';
import { toast } from 'sonner';

type Step = 'language' | 'level' | 'goal';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { completeOnboarding } = useUser();
  
  const [step, setStep] = useState<Step>('language');
  const [selections, setSelections] = useState<{
    language: Language | null;
    level: Level | null;
    goal: Goal | null;
  }>({
    language: null,
    level: null,
    goal: null,
  });

  const steps: Step[] = ['language', 'level', 'goal'];
  const currentStepIndex = steps.indexOf(step);
  const progress = ((currentStepIndex + 1) / steps.length) * 100;

  const handleNext = () => {
    if (step === 'language' && !selections.language) {
      toast.error('Please select a language');
      return;
    }
    if (step === 'level' && !selections.level) {
      toast.error('Please select your level');
      return;
    }
    if (step === 'goal' && !selections.goal) {
      toast.error('Please select your goal');
      return;
    }

    if (step === 'goal') {
      // Complete onboarding
      completeOnboarding(selections.language!, selections.level!, selections.goal!);
      toast.success('All set! Let\'s start learning!');
      navigate('/welcome');
    } else {
      setStep(steps[currentStepIndex + 1]);
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setStep(steps[currentStepIndex - 1]);
    }
  };

  const stepTitles = {
    language: 'What language do you want to learn?',
    level: 'What\'s your current level?',
    goal: 'What\'s your main goal?',
  };

  const stepDescriptions = {
    language: 'Choose the language you want to master',
    level: 'This helps us personalize your learning path',
    goal: 'We\'ll focus lessons around your objective',
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding (Desktop only) */}
      <div className="hidden lg:flex lg:w-2/5 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary/80" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-32 h-32 rounded-full bg-primary-foreground/20" />
          <div className="absolute bottom-40 right-20 w-48 h-48 rounded-full bg-primary-foreground/10" />
          <div className="absolute top-1/2 left-1/2 w-64 h-64 rounded-full bg-primary-foreground/5" />
        </div>
        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-14 h-14 bg-primary-foreground rounded-2xl flex items-center justify-center">
              <span className="text-primary font-bold text-2xl">L</span>
            </div>
            <span className="font-bold text-3xl text-primary-foreground">Lingua</span>
          </div>
          <h1 className="text-4xl xl:text-5xl font-bold text-primary-foreground mb-4 leading-tight">
            Let's personalize your learning journey
          </h1>
          <p className="text-lg text-primary-foreground/80 max-w-md">
            Answer a few questions to help us create the perfect learning experience for you.
          </p>
          
          <div className="mt-12 flex items-center gap-3">
            <Sparkles className="w-6 h-6 text-primary-foreground/80" />
            <span className="text-primary-foreground/80">AI-powered personalization</span>
          </div>
        </div>
      </div>

      {/* Right Panel - Onboarding Form */}
      <div className="w-full lg:w-3/5 flex items-center justify-center p-6 lg:p-12 gradient-hero">
        <div className="w-full max-w-2xl">
          {/* Progress */}
          <div className="mb-10">
            <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
              <span className="font-medium">Step {currentStepIndex + 1} of {steps.length}</span>
              <span className="font-semibold text-foreground">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Step Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="text-center lg:text-left mb-10">
                <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground mb-3">
                  {stepTitles[step]}
                </h1>
                <p className="text-muted-foreground text-base lg:text-lg">{stepDescriptions[step]}</p>
              </div>

              {/* Language Selection */}
              {step === 'language' && (
                <div className="grid grid-cols-2 gap-4 lg:gap-6">
                  {(Object.entries(languageConfig) as [Language, typeof languageConfig.english][]).map(
                    ([key, lang]) => (
                      <Card
                        key={key}
                        variant="interactive"
                        className={cn(
                          'cursor-pointer border-2 transition-all relative',
                          selections.language === key
                            ? 'border-primary shadow-glow'
                            : 'border-transparent'
                        )}
                        onClick={() => setSelections({ ...selections, language: key })}
                      >
                        <CardContent className="p-6 lg:p-8 text-center">
                          <span className="text-5xl lg:text-6xl mb-4 block">{lang.flag}</span>
                          <h3 className="text-lg lg:text-xl font-bold text-foreground">{lang.name}</h3>
                          <p className={cn('text-sm text-muted-foreground mt-1', lang.fontClass)}>
                            {lang.nativeName}
                          </p>
                          {selections.language === key && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute top-4 right-4 w-7 h-7 gradient-primary rounded-full flex items-center justify-center"
                            >
                              <Check className="w-4 h-4 text-primary-foreground" />
                            </motion.div>
                          )}
                        </CardContent>
                      </Card>
                    )
                  )}
                </div>
              )}

              {/* Level Selection */}
              {step === 'level' && (
                <div className="space-y-4">
                  {(Object.entries(levelConfig) as [Level, typeof levelConfig.A1][]).map(
                    ([key, level]) => (
                      <Card
                        key={key}
                        variant="interactive"
                        className={cn(
                          'cursor-pointer border-2 transition-all',
                          selections.level === key
                            ? 'border-primary shadow-glow'
                            : 'border-transparent'
                        )}
                        onClick={() => setSelections({ ...selections, level: key })}
                      >
                        <CardContent className="p-5 lg:p-6 flex items-center gap-5">
                          <div className={cn('px-4 py-2 rounded-xl text-base font-bold', level.color)}>
                            {key}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-bold text-lg text-foreground">{level.name}</h3>
                            <p className="text-sm text-muted-foreground mt-0.5">{level.description}</p>
                          </div>
                          {selections.level === key && (
                            <div className="w-7 h-7 gradient-primary rounded-full flex items-center justify-center">
                              <Check className="w-4 h-4 text-primary-foreground" />
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    )
                  )}
                </div>
              )}

              {/* Goal Selection */}
              {step === 'goal' && (
                <div className="grid grid-cols-2 gap-4 lg:gap-6">
                  {(Object.entries(goalConfig) as [Goal, typeof goalConfig['job-interview']][]).map(
                    ([key, goal]) => (
                      <Card
                        key={key}
                        variant="interactive"
                        className={cn(
                          'cursor-pointer border-2 transition-all relative',
                          selections.goal === key
                            ? 'border-primary shadow-glow'
                            : 'border-transparent'
                        )}
                        onClick={() => setSelections({ ...selections, goal: key })}
                      >
                        <CardContent className="p-6 lg:p-8 text-center">
                          <span className="text-4xl lg:text-5xl mb-4 block">{goal.icon}</span>
                          <h3 className="text-lg lg:text-xl font-bold text-foreground">{goal.name}</h3>
                          <p className="text-sm text-muted-foreground mt-1">{goal.description}</p>
                          {selections.goal === key && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute top-4 right-4 w-7 h-7 gradient-primary rounded-full flex items-center justify-center"
                            >
                              <Check className="w-4 h-4 text-primary-foreground" />
                            </motion.div>
                          )}
                        </CardContent>
                      </Card>
                    )
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex justify-between mt-10">
            <Button
              variant="ghost"
              onClick={handleBack}
              disabled={currentStepIndex === 0}
              className="gap-2 h-12 px-6 text-base"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </Button>
            <Button onClick={handleNext} className="gap-2 h-12 px-8 text-base font-semibold">
              {step === 'goal' ? 'Start Learning' : 'Continue'}
              <ArrowRight className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
