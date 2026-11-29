import React from 'react';
import { Sparkles, FileText, Upload, LayoutTemplate, ClipboardList } from 'lucide-react';
import { Button } from '../../components/Button';
import { InputOption } from '../../components/Generator/InputOption';
import { InputMode } from '../../types';

interface StepSelectionProps {
  onCancel: () => void;
  onSelect: (mode: InputMode) => void;
}

export const StepSelection: React.FC<StepSelectionProps> = ({ onCancel, onSelect }) => {
  return (
    <>
      <div className="flex justify-start mb-4 sm:mb-12">
        <Button variant="ghost" onClick={onCancel} className="text-luxury-umber text-[0.6rem] sm:text-sm">← &nbsp; Cancel Creation</Button>
      </div>
      <div className="flex flex-col gap-6 sm:gap-10 py-2 sm:py-4 animate-fade-in max-h-[80vh] overflow-y-auto px-2 sm:px-4 custom-scrollbar">
        <div className="text-center space-y-2 mb-6 sm:mb-12">
          <h2 className="text-2xl sm:text-5xl font-display font-bold text-luxury-ink tracking-tight">Create a Masterpiece</h2>
          <p className="text-luxury-umber font-medium text-sm sm:text-lg tracking-wide uppercase opacity-70">Define your starting point</p>
        </div>

        <div className="max-w-7xl mx-auto w-full pb-12">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3 sm:gap-8">
            <InputOption
              className="col-span-1 md:col-span-2"
              icon={Sparkles}
              title="Use a Prompt"
              description="Enter a topic and let AI research and structure it."
              onClick={() => onSelect("prompt")}
            />
            <InputOption
              className="col-span-1 md:col-span-2"
              icon={ClipboardList}
              title="Import Outline"
              description="Paste a slide-by-slide structure to preserve wording."
              onClick={() => onSelect("import")}
            />
            <InputOption
              className="col-span-1 md:col-span-2"
              icon={FileText}
              title="Paste Text"
              description="Turn notes, blogs, or articles into slides instantly."
              onClick={() => onSelect("text")}
            />
            <InputOption
              className="col-span-1 md:col-span-3"
              icon={Upload}
              title="Import File"
              description="Upload a PDF or Doc to extract key points."
              onClick={() => onSelect("document")}
            />
            <InputOption
              className="col-span-2 md:col-span-3"
              icon={LayoutTemplate}
              title="Use Template"
              description="Start with a pre-designed structural template."
              onClick={() => onSelect("template")}
              badge={"Beta"}
            />
          </div>
        </div>
      </div>
    </>
  );
};