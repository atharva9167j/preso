import React, { useState } from 'react';
import { Download, FileText, File, Image, X, Archive } from 'lucide-react';
import { Deck } from '../types';
import { exportPresentation } from '../services/export';
import { exportProject } from '../services/projectService';

interface ExportMenuProps {
  deck: Deck;
  currentSlideIndex: number;
  onClose: () => void;
}

type ExportFormat = 'html' | 'pdf' | 'pptx' | 'image' | 'presotx';

export const ExportMenu: React.FC<ExportMenuProps> = ({ deck, currentSlideIndex, onClose }) => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat | null>(null);
  const [progressMessage, setProgressMessage] = useState<string>('Distilling...');

  const handleExport = async (format: ExportFormat) => {
    setIsExporting(true);
    setExportFormat(format);

    try {
      if (format === 'presotx') {
        await exportProject(deck, (msg) => {
          setProgressMessage(msg);
        });
      } else {
        setProgressMessage('Distilling...');
        await exportPresentation(deck, format, format === 'image' ? currentSlideIndex : undefined);
      }
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
      setExportFormat(null);
      setProgressMessage('Distilling...');
      // Don't close immediately so user can see success
      setTimeout(() => onClose(), 500);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-luxury-ink/60 backdrop-blur-md animate-in fade-in z-[999999]">
      <div className="bg-luxury-canvas rounded-[1.5rem] sm:rounded-[3rem] shadow-[0_50px_120px_rgba(0,0,0,0.25)] w-[calc(100%-2rem)] sm:w-full max-w-xl p-5 sm:p-10 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 slide-in-from-bottom-8 border border-luxury-accent/10 m-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="w-11 h-11 sm:w-14 sm:h-14 bg-luxury-accent/5 rounded-[1.2rem] sm:rounded-[1.5rem] flex items-center justify-center shadow-inner flex-shrink-0">
              <Download className="text-luxury-accent w-5 h-5 sm:w-7 sm:h-7" />
            </div>
            <div>
              <h2 className="text-xl sm:text-3xl font-display font-bold text-luxury-ink tracking-tight">Export Masterpiece</h2>
              <p className="text-[0.55rem] sm:text-[0.6rem] font-bold text-luxury-umber uppercase tracking-[0.2em] opacity-50 mt-1">{deck.slides.length} Chapters</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 sm:p-3 hover:bg-luxury-surface rounded-full transition-all duration-300 text-luxury-umber/40 hover:text-luxury-ink"
            disabled={isExporting}
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        {/* Export Options */}
        <div className="space-y-3">
          <ExportOption
            icon={Archive}
            title="Preso Archive (.presotx)"
            description="Complete presentation project package for backups & sharing"
            format="presotx"
            onExport={handleExport}
            isExporting={isExporting && exportFormat === 'presotx'}
            progressMessage={progressMessage}
            disabled={isExporting}
            badge="Recommended"
          />

          <ExportOption
            icon={FileText}
            title="Interactive Archive (HTML)"
            description="Preserve all dynamic transitions and narrative flow"
            format="html"
            onExport={handleExport}
            isExporting={isExporting && exportFormat === 'html'}
            disabled={isExporting}
          />

          <ExportOption
            icon={File}
            title="Printed Folio (PDF)"
            description="Elegant static documentation for standard review"
            format="pdf"
            onExport={handleExport}
            isExporting={isExporting && exportFormat === 'pdf'}
            disabled={isExporting}
          />

          <ExportOption
            icon={File}
            title="Professional Suite (PPTX)"
            description="Industry-standard editable presentation format"
            format="pptx"
            onExport={handleExport}
            isExporting={isExporting && exportFormat === 'pptx'}
            disabled={isExporting}
            badge="Beta"
          />

          <ExportOption
            icon={Image}
            title="Single Frame Capture"
            description={`High-fidelity capture of Chapter #${currentSlideIndex + 1}`}
            format="image"
            onExport={handleExport}
            isExporting={isExporting && exportFormat === 'image'}
            disabled={isExporting}
          />
        </div>

        {/* Footer Note */}
        <div className="mt-4 sm:mt-5 p-4 sm:p-5 bg-luxury-surface/50 rounded-2xl border border-luxury-accent/5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-1.5 h-1.5 bg-luxury-accent rounded-full" />
            <p className="text-[0.65rem] font-bold text-luxury-ink uppercase tracking-widest">Aesthetic Assurance</p>
          </div>
          <p className="text-xs text-luxury-umber font-medium leading-relaxed opacity-70">
            Exporting as a Project Archive (.presotx) serializes and embeds all referenced fonts, custom styles,
            and media files, rendering the project independent of online assets.
          </p>
        </div>
      </div>
    </div>
  );
};

interface ExportOptionProps {
  icon: React.ElementType;
  title: string;
  description: string;
  format: ExportFormat;
  onExport: (format: ExportFormat) => void;
  isExporting: boolean;
  disabled: boolean;
  badge?: string;
  progressMessage?: string;
}

const ExportOption: React.FC<ExportOptionProps> = ({
  icon: Icon,
  title,
  description,
  format,
  onExport,
  isExporting,
  disabled,
  badge,
  progressMessage
}) => {
  return (
    <button
      onClick={() => onExport(format)}
      disabled={disabled}
      className={`w-full flex items-start gap-3 sm:gap-5 p-3 sm:p-4 rounded-2xl border transition-all duration-500 group relative ${disabled
          ? 'opacity-40 cursor-not-allowed border-luxury-accent/5'
          : 'border-luxury-accent/5 hover:border-luxury-accent/30 hover:bg-white hover:shadow-xl cursor-pointer'
        }`}
    >
      <div className={`w-11 h-11 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-700 ${disabled
          ? 'bg-luxury-surface'
          : 'bg-luxury-surface group-hover:bg-luxury-accent group-hover:text-white group-hover:shadow-lg group-hover:shadow-luxury-accent/20'
        }`}>
        {isExporting ? (
          <div className="w-5 h-5 sm:w-6 sm:h-6 border-[3px] border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <Icon className={`w-5 h-5 sm:w-7 sm:h-7 ${disabled ? 'text-luxury-umber/30' : 'text-luxury-accent group-hover:text-white transition-colors duration-500'}`} />
        )}
      </div>

      <div className="flex-1 text-left pt-0.5 sm:pt-1">
        <div className="flex items-center gap-2 sm:gap-3">
          <h3 className="font-display font-bold text-base sm:text-lg text-luxury-ink tracking-tight">{title}</h3>
          {badge && (
            <span className="px-1.5 py-0.5 bg-luxury-accent/10 text-luxury-accent text-[8px] sm:text-[9px] font-bold rounded-full uppercase tracking-widest border border-luxury-accent/10">
              {badge}
            </span>
          )}
        </div>
        <p className="text-[10px] sm:text-xs text-luxury-umber font-medium opacity-60 mt-0.5 leading-tight">{description}</p>
      </div>

      {!disabled && !isExporting && (
        <div className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-luxury-accent/5 group-hover:bg-luxury-accent transition-all duration-500 flex-shrink-0 mt-2">
          <Download size={18} className="text-luxury-accent group-hover:text-white" />
        </div>
      )}

      {isExporting && (
        <div className="text-[9px] sm:text-[0.65rem] font-bold text-luxury-accent mt-3 uppercase tracking-tighter animate-pulse flex-shrink-0 max-w-[80px] sm:max-w-none truncate">{progressMessage || 'Distilling...'}</div>
      )}
    </button>
  );
};