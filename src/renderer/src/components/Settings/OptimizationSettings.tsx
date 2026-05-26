import { ProfilePicker } from './parts/ProfilePicker';
import { FormatSelector } from './parts/FormatSelector';
import { WidthSelector } from './parts/WidthSelector';
import { QualitySelector } from './parts/QualitySelector';
import { AdvancedOptions } from './parts/AdvancedOptions';

interface OptimizationSettingsProps {
  /** If false, hides the file-output options (used for the Single mode preview panel). */
  showOutputOptions?: boolean;
  hasAlphaWarning?: boolean;
}

export function OptimizationSettings({
  showOutputOptions = true,
  hasAlphaWarning = false,
}: OptimizationSettingsProps) {
  return (
    <div className="space-y-6">
      <ProfilePicker />
      <FormatSelector hasAlphaWarning={hasAlphaWarning} />
      <WidthSelector />
      <QualitySelector />
      <AdvancedOptions showOutputOptions={showOutputOptions} />
    </div>
  );
}
