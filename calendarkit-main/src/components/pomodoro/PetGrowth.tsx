import React, { useState, useEffect } from 'react';

interface PetGrowthProps {
  level: number;
  petType: 'cat' | 'dog' | 'bird';
  isActive: boolean;
  isBreak: boolean;
  progress: number;
}

const PetGrowth: React.FC<PetGrowthProps> = ({ level, petType, isActive, isBreak, progress }) => {
  // Calculate growth stage based on timer progress (0 = start/baby, 1 = end/adult)
  const growthStage = isActive && !isBreak ? 1 - progress : 0;
  
  const getPetSize = () => {
    // Base size increases with level
    const baseSize = 60 + (level * 5);
    
    // Growth animation during active sessions
    const growthMultiplier = isActive && !isBreak ? 1 + (growthStage * 0.5) : 1;
    
    const size = baseSize * growthMultiplier;
    
    return {
      width: `${size}px`,
      height: `${size}px`,
    };
  };
  
  const renderPet = () => {
    const style = getPetSize();
    const containerSize = 180;
    
    // Common background colors for each pet type
    const bgColors = {
      cat: 'bg-amber-100',
      dog: 'bg-orange-100',
      bird: 'bg-blue-100'
    };
    
    switch (petType) {
      case 'cat':
        return (
          <div className={`rounded-full ${bgColors.cat} flex items-center justify-center transition-all duration-1000`} 
               style={{ width: `${containerSize}px`, height: `${containerSize}px` }}>
            <div className="transition-all duration-1000" style={{ ...style }}>
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Cat body */}
                <path d="M12 6C7 6 5 10 5 14C5 18 7 20 12 20C17 20 19 18 19 14C19 10 17 6 12 6Z" fill="#f9a825"/>
                {/* Cat face */}
                <circle cx="9" cy="12" r={0.8 + growthStage * 0.4} fill="#5d4037"/>
                <circle cx="15" cy="12" r={0.8 + growthStage * 0.4} fill="#5d4037"/>
                <path d={`M11 ${14 + growthStage} C11 ${14 + growthStage} 11.5 ${14.5 + growthStage * 0.5} 12 ${14.5 + growthStage * 0.5} C12.5 ${14.5 + growthStage * 0.5} 13 ${14 + growthStage} 13 ${14 + growthStage}`} 
                      stroke="#5d4037" strokeWidth="0.5" strokeLinecap="round"/>
                {/* Cat ears */}
                <path d={`M7 ${8 - growthStage * 2} L9 ${10 - growthStage}`} stroke="#5d4037" strokeWidth={1 + growthStage} strokeLinecap="round"/>
                <path d={`M17 ${8 - growthStage * 2} L15 ${10 - growthStage}`} stroke="#5d4037" strokeWidth={1 + growthStage} strokeLinecap="round"/>
                {/* Cat whiskers - appear as cat grows */}
                <path d={`M8 14 L${6 - growthStage * 2} 13.5`} stroke="#5d4037" strokeWidth={0.3 + growthStage * 0.3} strokeLinecap="round" 
                      style={{ opacity: growthStage * 0.8 }}/>
                <path d={`M8 15 L${6 - growthStage * 2} 15`} stroke="#5d4037" strokeWidth={0.3 + growthStage * 0.3} strokeLinecap="round"
                      style={{ opacity: growthStage * 0.8 }}/>
                <path d={`M16 14 L${18 + growthStage * 2} 13.5`} stroke="#5d4037" strokeWidth={0.3 + growthStage * 0.3} strokeLinecap="round"
                      style={{ opacity: growthStage * 0.8 }}/>
                <path d={`M16 15 L${18 + growthStage * 2} 15`} stroke="#5d4037" strokeWidth={0.3 + growthStage * 0.3} strokeLinecap="round"
                      style={{ opacity: growthStage * 0.8 }}/>
              </svg>
            </div>
          </div>
        );
        
      case 'dog':
        return (
          <div className={`rounded-full ${bgColors.dog} flex items-center justify-center transition-all duration-1000`} 
               style={{ width: `${containerSize}px`, height: `${containerSize}px` }}>
            <div className="transition-all duration-1000" style={{ ...style }}>
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Dog body */}
                <path d="M12 6C7 6 5 10 5 14C5 18 7 20 12 20C17 20 19 18 19 14C19 10 17 6 12 6Z" fill="#8d6e63"/>
                {/* Dog face */}
                <circle cx="9" cy="12" r={0.8 + growthStage * 0.4} fill="#3e2723"/>
                <circle cx="15" cy="12" r={0.8 + growthStage * 0.4} fill="#3e2723"/>
                <path d={`M11 ${15 + growthStage * 0.5} C11 ${15 + growthStage * 0.5} 11.5 ${15.5 + growthStage * 0.5} 12 ${15.5 + growthStage * 0.5} C12.5 ${15.5 + growthStage * 0.5} 13 ${15 + growthStage * 0.5} 13 ${15 + growthStage * 0.5}`} 
                      stroke="#3e2723" strokeWidth="0.5" strokeLinecap="round"/>
                {/* Dog nose */}
                <path d={`M12 ${14 + growthStage * 0.5} L12 ${14.5 + growthStage}`} stroke="#3e2723" strokeWidth={0.5 + growthStage * 0.5} strokeLinecap="round"/>
                <circle cx="12" cy={14 + growthStage * 1.5} r={0.5 + growthStage * 0.5} fill="#3e2723"/>
                {/* Dog ears */}
                <path d={`M6 ${9 - growthStage * 2} Q7 ${7 - growthStage * 3} 9 ${9 - growthStage}`} 
                      stroke="#3e2723" strokeWidth={1 + growthStage} strokeLinecap="round" fill="none"/>
                <path d={`M18 ${9 - growthStage * 2} Q17 ${7 - growthStage * 3} 15 ${9 - growthStage}`} 
                      stroke="#3e2723" strokeWidth={1 + growthStage} strokeLinecap="round" fill="none"/>
                {/* Dog tail - appears as dog grows */}
                <path d={`M12 20 Q${14 + growthStage * 4} ${22 + growthStage * 2} ${16 + growthStage * 4} ${20 + growthStage * 2}`} 
                      stroke="#8d6e63" strokeWidth={1 + growthStage} strokeLinecap="round" fill="none"
                      style={{ opacity: growthStage * 0.8 }}/>
              </svg>
            </div>
          </div>
        );
        
      case 'bird':
        return (
          <div className={`rounded-full ${bgColors.bird} flex items-center justify-center transition-all duration-1000`} 
               style={{ width: `${containerSize}px`, height: `${containerSize}px` }}>
            <div className="transition-all duration-1000" style={{ ...style }}>
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Bird body */}
                <path d="M12 8C8 8 6 11 6 14C6 17 8 19 12 19C16 19 18 17 18 14C18 11 16 8 12 8Z" fill="#42a5f5"/>
                {/* Bird face */}
                <circle cx="10" cy="12" r={0.6 + growthStage * 0.3} fill="#01579b"/>
                <circle cx="14" cy="12" r={0.6 + growthStage * 0.3} fill="#01579b"/>
                {/* Bird beak */}
                <path d={`M11 ${13 + growthStage * 0.5} L12 ${14 + growthStage} L13 ${13 + growthStage * 0.5}`} 
                      stroke="#ff6f00" strokeWidth={1 + growthStage * 0.5} strokeLinecap="round" fill="#ffa000"/>
                {/* Bird wings - grow as bird matures */}
                <path d={`M${7 - growthStage * 2} ${13 + growthStage} Q${8 - growthStage} ${11 + growthStage * 2} ${9 - growthStage} ${13 + growthStage * 2}`} 
                      stroke="#0288d1" strokeWidth={0.5 + growthStage * 0.5} strokeLinecap="round" fill="#29b6f6"
                      style={{ opacity: 0.2 + growthStage * 0.8 }}/>
                <path d={`M${17 + growthStage * 2} ${13 + growthStage} Q${16 + growthStage} ${11 + growthStage * 2} ${15 + growthStage} ${13 + growthStage * 2}`} 
                      stroke="#0288d1" strokeWidth={0.5 + growthStage * 0.5} strokeLinecap="round" fill="#29b6f6"
                      style={{ opacity: 0.2 + growthStage * 0.8 }}/>
                {/* Bird tail feathers - appear as bird grows */}
                <path d={`M11 ${19 + growthStage} L12 ${20 + growthStage * 2} L13 ${19 + growthStage}`} 
                      stroke="#0288d1" strokeWidth={0.5 + growthStage * 0.5} strokeLinecap="round" fill="#29b6f6"
                      style={{ opacity: growthStage * 0.8 }}/>
              </svg>
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };
  
  return (
    <div className="relative flex items-center justify-center">
      {renderPet()}
    </div>
  );
};

export default PetGrowth;
