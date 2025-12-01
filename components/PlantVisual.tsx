import React from 'react';
import { PlantStage } from '../types';

interface PlantVisualProps {
  stage: PlantStage;
  type?: 'sunflower' | 'rose' | 'cactus' | 'tulip' | 'money-tree';
  className?: string;
  progress?: number; // 0 to 1. If provided, renders full plant with progress mask (unless wilted)
}

export const PlantVisual: React.FC<PlantVisualProps> = ({ stage, type = 'sunflower', className = '', progress }) => {
  // --- Common Elements ---
  const pot = (
    <g transform="translate(40, 140)">
      <path d="M10,0 L110,0 L95,60 L25,60 Z" fill="#8B4513" stroke="#5D2906" strokeWidth="2" />
      <path d="M0,-10 L120,-10 L120,0 L0,0 Z" fill="#A0522D" stroke="#5D2906" strokeWidth="2" />
      {/* Decorative 'Fu' or Coin on pot */}
      {type === 'money-tree' && (
         <circle cx="60" cy="25" r="12" fill="#DAA520" opacity="0.8" />
      )}
      {type === 'money-tree' && (
         <rect x="56" y="21" width="8" height="8" fill="#8B4513" opacity="0.6" />
      )}
    </g>
  );

  const seed = (
    <circle cx="100" cy="140" r="8" fill="#5D2906" />
  );

  const wiltedEffect = (
    <g opacity="0.6">
        <text x="50" y="100" fontSize="20" fill="#555">需要浇水！</text>
    </g>
  );

  // --- Standard Plants (Sunflower, Rose, etc.) ---
  const stem = (height: number) => (
    <path 
      d={`M100,140 Q105,${140 - height/2} 100,${140 - height}`} 
      stroke="#228B22" 
      strokeWidth="6" 
      fill="none" 
      className="transition-all duration-1000 ease-in-out"
    />
  );

  const leafLeft = (y: number, scale: number) => (
    <path 
      d={`M100,${y} Q60,${y - 10} 60,${y - 30} Q80,${y - 10} 100,${y}`} 
      fill="#32CD32" 
      transform={`scale(${scale})`}
      transform-origin="100 100"
      className="origin-center"
    />
  );
  
  const leafRight = (y: number, scale: number) => (
    <path 
      d={`M100,${y} Q140,${y - 10} 140,${y - 30} Q120,${y - 10} 100,${y}`} 
      fill="#32CD32" 
      transform={`scale(${scale})`}
      transform-origin="100 100"
      className="origin-center"
    />
  );

  const flowerHead = () => {
    switch (type) {
        case 'rose':
            return (
                <g transform="translate(100, 60)">
                    <circle r="25" fill="#DC143C" />
                    <circle r="15" fill="#FF69B4" />
                </g>
            );
        case 'tulip':
             return (
                <g transform="translate(100, 60)">
                    <path d="M-20,20 Q0,40 20,20 Q20,-30 0,-30 Q-20,-30 -20,20" fill="#FFD700" />
                </g>
             );
        default: // Sunflower
            return (
                <g transform="translate(100, 50)">
                    {[0, 45, 90, 135, 180, 225, 270, 315].map((rot, i) => (
                        <ellipse 
                            key={i} 
                            cx="0" cy="-35" rx="8" ry="25" 
                            fill="#FFD700" 
                            transform={`rotate(${rot})`} 
                        />
                    ))}
                    <circle r="20" fill="#8B4513" />
                </g>
            );
    }
  };

  // --- Money Tree Components ---
  const moneyTreeTrunk = (
    <g>
      <path d="M90,140 Q85,100 100,50" stroke="#8B4513" strokeWidth="8" fill="none" />
      <path d="M110,140 Q115,100 100,50" stroke="#A0522D" strokeWidth="8" fill="none" />
      <path d="M100,140 Q100,100 100,50" stroke="#654321" strokeWidth="4" fill="none" />
    </g>
  );

  const moneyTreeLeaves = (x: number, y: number, scale: number = 1) => (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
       <ellipse cx="0" cy="-15" rx="6" ry="14" fill="#228B22" transform="rotate(0)" />
       <ellipse cx="0" cy="-15" rx="6" ry="14" fill="#228B22" transform="rotate(72)" />
       <ellipse cx="0" cy="-15" rx="6" ry="14" fill="#228B22" transform="rotate(144)" />
       <ellipse cx="0" cy="-15" rx="6" ry="14" fill="#228B22" transform="rotate(216)" />
       <ellipse cx="0" cy="-15" rx="6" ry="14" fill="#228B22" transform="rotate(288)" />
    </g>
  );

  const goldCoin = (x: number, y: number) => (
    <g transform={`translate(${x}, ${y})`}>
        <circle r="7" fill="#FFD700" stroke="#DAA520" strokeWidth="1" />
        <rect x="-2.5" y="-2.5" width="5" height="5" fill="none" stroke="#B8860B" strokeWidth="1" />
    </g>
  );

  const renderFullMoneyTree = () => (
    <g>
        {pot}
        {moneyTreeTrunk}
        {/* Layered leaves and coins */}
        {moneyTreeLeaves(100, 50, 1.2)}
        {moneyTreeLeaves(70, 70, 0.9)}
        {moneyTreeLeaves(130, 70, 0.9)}
        {moneyTreeLeaves(85, 30, 0.8)}
        {moneyTreeLeaves(115, 30, 0.8)}
        
        {goldCoin(100, 50)}
        {goldCoin(60, 65)}
        {goldCoin(140, 65)}
        {goldCoin(80, 20)}
        {goldCoin(120, 20)}
    </g>
  );

  // --- Rendering Logic ---

  // Handle "Wilted" state first (overrides progress)
  if (stage === PlantStage.WILTED) {
    if (type === 'money-tree') {
       return (
        <svg viewBox="0 0 200 220" className={`w-full h-full drop-shadow-xl ${className}`}>
           <g filter="grayscale(90%) opacity(0.7)">{renderFullMoneyTree()}</g>
           {wiltedEffect}
        </svg>
       );
    }
    return (
        <svg viewBox="0 0 200 220" className={`w-full h-full drop-shadow-xl ${className}`}>
            <g filter="grayscale(80%)">{pot}{stem(50)}{wiltedEffect}</g>
        </svg>
    );
  }

  // Handle Progress Mask Mode (Only for Money Tree for now, or generally if requested)
  if (typeof progress === 'number' && type === 'money-tree') {
    // Ensure progress is between 0 and 1
    const p = Math.max(0, Math.min(1, progress));
    // Calculate mask height. SVG height is 220.
    // We want to reveal from bottom (220) to top (0).
    // Mask y starts at 220 and moves up.
    // Or simpler: define a rect that grows from y=220 upwards.
    // Rect y = 220 - (220 * p), height = 220 * p
    
    return (
        <svg viewBox="0 0 200 220" className={`w-full h-full drop-shadow-xl ${className}`}>
            <defs>
                <clipPath id={`grow-mask-${p}`}>
                    <rect x="0" y={220 - (220 * p)} width="200" height={220 * p} />
                </clipPath>
            </defs>

            {/* 1. Background "Ghost" Layer (Full tree, faded/gray) to show potential */}
            <g opacity="0.15" filter="grayscale(100%)">
                {renderFullMoneyTree()}
            </g>

            {/* 2. Foreground "Live" Layer (Full tree, revealed by progress) */}
            <g clipPath={`url(#grow-mask-${p})`}>
                {renderFullMoneyTree()}
            </g>
            
            {/* Optional sparkle if complete */}
            {p >= 0.99 && (
                <g className="animate-pulse">
                     <circle cx="100" cy="50" r="30" fill="white" opacity="0.2" filter="blur(10px)"/>
                </g>
            )}
        </svg>
    );
  }

  // Standard Stage-based Rendering (for Gallery or other plants)
  const renderContent = () => {
    if (type === 'money-tree') return renderFullMoneyTree(); // Fallback for gallery view

    switch (stage) {
      case PlantStage.SEED:
        return <>{pot}{seed}</>;
      case PlantStage.SPROUT:
        return <>{pot}{stem(30)}{leafLeft(130, 0.5)}</>;
      case PlantStage.BUD:
        return <>{pot}{stem(60)}{leafLeft(120, 0.8)}{leafRight(100, 0.6)}</>;
      case PlantStage.FLOWER:
        return <>{pot}{stem(90)}{leafLeft(120, 1)}{leafRight(100, 1)}{flowerHead()}</>;
      default:
        return null;
    }
  };

  return (
    <svg 
      viewBox="0 0 200 220" 
      className={`w-full h-full drop-shadow-xl ${className} ${stage === PlantStage.FLOWER || type === 'money-tree' ? 'animate-gentle-bounce' : ''}`}
    >
      {renderContent()}
    </svg>
  );
};