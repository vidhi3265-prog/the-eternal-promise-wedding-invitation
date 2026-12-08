import { Button, Popover, Slider, Tooltip } from 'antd';
import {
  ArrowUp,
  Music,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { WEDDING_CHAPTERS } from '../data/weddingData';

interface AudioControlBarProps {
  activeChapterIndex: number;
  audioInitialized: boolean;
  muted: boolean;
  sfxEnabled: boolean;
  volume: number;
  onScrollTop: () => void;
  onToggleAudio: () => void;
  onToggleSfx: () => void;
  onVolumeChange: (value: number) => void;
  onOpenOrganizer: () => void;
}

export function AudioControlBar({
  activeChapterIndex,
  audioInitialized,
  muted,
  sfxEnabled,
  volume,
  onScrollTop,
  onToggleAudio,
  onToggleSfx,
  onVolumeChange,
  onOpenOrganizer,
}: AudioControlBarProps) {
  const chapterMeta = WEDDING_CHAPTERS[activeChapterIndex] || WEDDING_CHAPTERS[0];
  const isPlaying = audioInitialized && !muted;

  const volumePanel = (
    <div className="w-44 space-y-2 p-1">
      <div className="flex items-center justify-between text-xs text-[#57534E]">
        <span>Music Volume</span>
        <span className="tabular-nums">{Math.round(volume * 100)}%</span>
      </div>
      <Slider
        min={0}
        max={100}
        value={Math.round(volume * 100)}
        onChange={(val) => onVolumeChange(val / 100)}
      />
    </div>
  );

  return (
    <footer className="sticky bottom-0 z-30 border-t border-[#E6DFD1] bg-[#FBF9F5]/95 backdrop-blur-md">
      <div className="mx-auto flex h-12 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <Tooltip title={isPlaying ? 'Mute Wedding Score' : 'Play Wedding Score'}>
            <Button
              size="small"
              onClick={onToggleAudio}
              aria-label={isPlaying ? 'Mute wedding music' : 'Play wedding music'}
              className="flex h-8 items-center gap-1.5 border-[#DFD5C3] bg-[#FFFFFF] text-xs text-[#1C1917] whitespace-nowrap"
            >
              {isPlaying ? (
                <Volume2 className="h-3.5 w-3.5 text-[#B58D3D]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#78716C]" />
              )}
              <span className="hidden sm:inline">{isPlaying ? 'Music On' : 'Music Off'}</span>
            </Button>
          </Tooltip>

          <Popover content={volumePanel} trigger="click" placement="topLeft">
            <Button
              size="small"
              aria-label="Adjust music volume"
              className="hidden h-8 items-center gap-1.5 border-[#DFD5C3] bg-[#FFFFFF] text-xs text-[#57534E] sm:flex whitespace-nowrap"
            >
              <Music className="h-3.5 w-3.5 text-[#B58D3D]" />
              <span className="max-w-[175px] truncate">{chapterMeta.moodTitle}</span>
            </Button>
          </Popover>

          <Tooltip title={sfxEnabled ? 'Turn Off Transition Chimes' : 'Turn On Transition Chimes'}>
            <Button
              size="small"
              onClick={onToggleSfx}
              aria-label={sfxEnabled ? 'Disable sound effects' : 'Enable sound effects'}
              className={`flex h-8 items-center gap-1 border-[#DFD5C3] bg-[#FFFFFF] text-xs whitespace-nowrap ${
                sfxEnabled ? 'text-[#1C1917]' : 'text-[#A8A29E]'
              }`}
            >
              <Sparkles className={`h-3.5 w-3.5 ${sfxEnabled ? 'text-[#B58D3D]' : 'text-[#A8A29E]'}`} />
              <span className="hidden md:inline">SFX</span>
            </Button>
          </Tooltip>
        </div>

        <div className="flex items-center gap-2">
          <span className="max-w-[150px] truncate text-xs font-medium text-[#57534E] sm:max-w-none">
            {chapterMeta.label}
          </span>

          <Tooltip title="Open Wedding Organizer Portal">
            <Button
              size="small"
              onClick={onOpenOrganizer}
              aria-label="Open wedding organizer portal"
              className="hidden h-8 items-center gap-1.5 border-[#DFD5C3] bg-[#FFFFFF] text-xs text-[#57534E] hover:text-[#1C1917] md:flex whitespace-nowrap"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#B58D3D]" />
              <span>Organizer</span>
            </Button>
          </Tooltip>

          <Tooltip title="Back to Top">
            <Button
              size="small"
              onClick={onScrollTop}
              aria-label="Scroll back to top"
              className="flex h-8 w-8 items-center justify-center border-[#DFD5C3] bg-[#FFFFFF] p-0"
            >
              <ArrowUp className="h-3.5 w-3.5 text-[#1C1917]" />
            </Button>
          </Tooltip>
        </div>
      </div>
    </footer>
  );
}
