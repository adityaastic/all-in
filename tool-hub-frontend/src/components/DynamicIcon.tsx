import React from 'react';
import * as LucideIcons from 'lucide-react';

interface DynamicIconProps {
  name: string;
  size?: number | string;
  color?: string;
  className?: string;
}

/**
 * Dynamically resolves and renders a Lucide icon from its string name.
 * Default fallback is `HelpCircle` if the name is not found.
 */
export const DynamicIcon: React.FC<DynamicIconProps> = ({ name, ...props }) => {
  // We need to disable the generic types TS error temporarily to pull from the module map
  const IconComponent = (LucideIcons as any)[name];
  
  if (!IconComponent) {
    // Return a default icon or null if the icon string name is invalid
    const FallbackIcon = LucideIcons.HelpCircle;
    return <FallbackIcon {...props} />;
  }
  
  return <IconComponent {...props} />;
};

export default DynamicIcon;
