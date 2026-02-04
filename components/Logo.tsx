
import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
  textPrimary?: string;
  textSecondary?: string;
}

const Logo: React.FC<LogoProps> = ({ 
  size = 'md', 
  showText = true, 
  primaryColor = '#1d5fb1', 
  secondaryColor = '#8cc63f',
  textPrimary = 'Cogni',
  textSecondary = 'Hub'
}) => {
  const sizes = {
    sm: { pin: 'w-8 h-8 sm:w-12 sm:h-12', text: 'text-xl sm:text-2xl', spacing: 'mt-1 sm:mt-2' },
    md: { pin: 'w-16 h-16 sm:w-24 sm:h-24', text: 'text-2xl sm:text-4xl', spacing: 'mt-2 sm:mt-4' },
    lg: { pin: 'w-32 h-32 sm:w-48 sm:h-48', text: 'text-4xl sm:text-6xl', spacing: 'mt-4 sm:mt-6' },
    xl: { pin: 'w-48 h-48 sm:w-72 sm:h-72', text: 'text-7xl sm:text-8xl', spacing: 'mt-6 sm:mt-8' },
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <div className={`${sizes[size].pin} relative transition-transform hover:scale-105 duration-500`}>
        {/* Subtle Shadow under the pin */}
        <div className="absolute bottom-[-5%] left-1/2 -translate-x-1/2 w-[60%] h-[10%] bg-black/10 blur-md rounded-[100%]" />
        
        <svg viewBox="0 0 100 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          <defs>
            {/* Gradient from Bottom-Left (Blue) to Top-Right (Green) to match reference */}
            <linearGradient id={`pinGradient-${primaryColor}-${secondaryColor}`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={primaryColor} />
              <stop offset="100%" stopColor={secondaryColor} />
            </linearGradient>
          </defs>
          
          {/* Pin Shape */}
          <path 
            d="M50 0C25.147 0 5 20.147 5 45C5 58.5 15 75 50 115C85 75 95 58.5 95 45C95 20.147 74.853 0 50 0Z" 
            fill={`url(#pinGradient-${primaryColor}-${secondaryColor})`} 
          />
          
          {/* Brain Node Network */}
          <g transform="translate(0, 5)">
            {/* Connection Lines - White, slightly transparent */}
            <g stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.95">
              {/* Left Hemisphere Connections */}
              <line x1="25" y1="35" x2="35" y2="25" />
              <line x1="35" y1="25" x2="50" y2="20" />
              <line x1="25" y1="35" x2="20" y2="45" />
              <line x1="20" y1="45" x2="30" y2="55" />
              <line x1="30" y1="55" x2="45" y2="50" />
              <line x1="45" y1="50" x2="50" y2="40" />
              <line x1="50" y1="40" x2="35" y2="25" />
              <line x1="25" y1="35" x2="45" y2="50" />
              <line x1="30" y1="55" x2="45" y2="65" />
              
              {/* Right Hemisphere Connections */}
              <line x1="75" y1="35" x2="65" y2="25" />
              <line x1="65" y1="25" x2="50" y2="20" />
              <line x1="75" y1="35" x2="80" y2="45" />
              <line x1="80" y1="45" x2="70" y2="55" />
              <line x1="70" y1="55" x2="55" y2="50" />
              <line x1="55" y1="50" x2="50" y2="40" />
              <line x1="50" y1="40" x2="65" y2="25" />
              <line x1="75" y1="35" x2="55" y2="50" />
              <line x1="70" y1="55" x2="55" y2="65" />

              {/* Center/Cross Connections */}
              <line x1="50" y1="20" x2="50" y2="40" />
              <line x1="50" y1="40" x2="50" y2="60" />
              <line x1="45" y1="65" x2="55" y2="65" />
            </g>

            {/* Nodes - White circles */}
            <g fill="white">
              {/* Top Center */}
              <circle cx="50" cy="20" r="3" />
              <circle cx="50" cy="40" r="3" />
              
              {/* Left Side */}
              <circle cx="35" cy="25" r="3" />
              <circle cx="25" cy="35" r="3" />
              <circle cx="20" cy="45" r="3" />
              <circle cx="30" cy="55" r="3" />
              <circle cx="45" cy="50" r="3" />
              <circle cx="45" cy="65" r="3" />

              {/* Right Side */}
              <circle cx="65" cy="25" r="3" />
              <circle cx="75" cy="35" r="3" />
              <circle cx="80" cy="45" r="3" />
              <circle cx="70" cy="55" r="3" />
              <circle cx="55" cy="50" r="3" />
              <circle cx="55" cy="65" r="3" />
            </g>
          </g>
        </svg>
      </div>

      {showText && (
        <div className={`${sizes[size].spacing} font-bold ${sizes[size].text} tracking-tighter font-sans text-center whitespace-nowrap`}>
          <span style={{ color: primaryColor }}>{textPrimary}</span>
          <span style={{ color: secondaryColor }}>{textSecondary}</span>
        </div>
      )}
    </div>
  );
};

export default Logo;
