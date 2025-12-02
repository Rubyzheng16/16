import React from 'react';

// --- Step 1 Assets (Side View) ---

export const RawCake = () => (
  <div className="w-48 h-24 bg-yellow-100 rounded-full shadow-inner border-2 border-yellow-200 relative transform rotate-x-12">
    <div className="absolute top-0 left-0 w-full h-full opacity-20 bg-[radial-gradient(circle,_#d97706_1px,_transparent_1px)] [background-size:8px_8px] rounded-full"></div>
  </div>
);

export const BakedCake = () => (
  <div className="w-48 h-24 bg-[#eab308] rounded-[2rem] shadow-lg border-2 border-[#a16207] relative overflow-hidden flex items-center justify-center">
    <div className="absolute inset-0 bg-black opacity-10"></div>
    {/* Pores */}
    <div className="absolute top-4 left-8 w-2 h-2 bg-[#854d0e] rounded-full opacity-30"></div>
    <div className="absolute top-10 left-20 w-3 h-3 bg-[#854d0e] rounded-full opacity-30"></div>
    <div className="absolute bottom-6 right-10 w-2 h-2 bg-[#854d0e] rounded-full opacity-30"></div>
  </div>
);

export const Oven = ({ isOpen, isBaking, children }: any) => (
  <div className="w-80 h-80 bg-slate-200 rounded-3xl border-4 border-slate-300 shadow-2xl flex flex-col items-center justify-center relative p-4 z-0">
    {/* Controls */}
    <div className="absolute top-4 w-full flex justify-center space-x-4">
      <div className={`w-3 h-3 rounded-full ${isBaking ? 'bg-red-500 animate-pulse' : 'bg-slate-400'}`}></div>
      <div className="w-3 h-3 rounded-full bg-slate-400"></div>
    </div>
    
    {/* Glass Door / Internal */}
    <div className={`w-64 h-56 mt-6 bg-slate-700 rounded-xl relative flex items-center justify-center overflow-hidden transition-colors duration-1000 ${isBaking ? 'bg-orange-900' : ''}`}>
      {isBaking && <div className="absolute inset-0 bg-orange-500 opacity-20 animate-pulse"></div>}
      {children}
    </div>
    
    {/* Door Overlay for 'Closed' state */}
    {!isOpen && (
      <div className="absolute inset-0 bg-white opacity-10 rounded-3xl pointer-events-none"></div>
    )}
  </div>
);

// --- Step 2 Assets (Top Down View) ---

export const TopDownBowl = ({ 
  hasMilk, 
  fruitEmoji, 
  mixProgress, 
  targetColor 
}: { 
  hasMilk: boolean, 
  fruitEmoji: string | null, 
  mixProgress: number,
  targetColor: string 
}) => {
  // Interpolate color from White (milk) to TargetColor
  // Simple approximation for CSS
  const displayColor = mixProgress > 0 ? targetColor : '#ffffff';
  const opacity = mixProgress > 0 ? 0.8 + (mixProgress/500) : 0.9; // become more solid

  return (
    <div className="w-64 h-64 rounded-full bg-slate-100 border-8 border-slate-300 shadow-2xl relative flex items-center justify-center overflow-hidden">
      {/* Inner Shadow */}
      <div className="absolute inset-0 rounded-full shadow-[inset_0_0_40px_rgba(0,0,0,0.1)] pointer-events-none z-20"></div>
      
      {/* Liquid Content */}
      <div 
        className={`w-full h-full rounded-full transition-all duration-1000 ease-in-out transform ${hasMilk ? 'scale-100' : 'scale-0'}`}
        style={{ 
          backgroundColor: displayColor,
          opacity: hasMilk ? 1 : 0,
          filter: mixProgress < 50 ? 'blur(1px)' : 'none'
        }}
      >
        {/* Swirl animation when mixing */}
        {mixProgress > 0 && mixProgress < 100 && (
          <div className="absolute inset-0 border-4 border-white opacity-50 rounded-full animate-spin [animation-duration:3s]"></div>
        )}
      </div>

      {/* Fruit Floating */}
      {fruitEmoji && (
        <div 
          className={`absolute text-4xl transition-all duration-500 ${mixProgress > 50 ? 'scale-0 opacity-0' : 'scale-100 animate-bounce'}`}
        >
          {fruitEmoji}
        </div>
      )}
    </div>
  );
};

export const MilkCarton = ({ isPouring }: { isPouring: boolean }) => (
  <div className={`relative transition-transform duration-300 ${isPouring ? 'rotate-[-45deg]' : ''}`}>
    <div className="w-20 h-32 bg-blue-500 rounded-lg relative overflow-hidden border-2 border-blue-600 shadow-md">
       <div className="w-full h-full bg-white absolute top-0 left-0 clip-path-milk"></div>
       <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-2xl">🥛</div>
       <div className="absolute top-4 left-1/2 -translate-x-1/2 font-bold text-white text-xs tracking-widest">MILK</div>
    </div>
    {/* Pouring Stream */}
    {isPouring && (
      <div className="absolute top-2 -left-4 w-4 h-48 bg-white rounded-full z-0 animate-pulse origin-top transform rotate-45"></div>
    )}
  </div>
);

export const WhiskTool = () => (
  <div className="w-12 h-32 flex flex-col items-center pointer-events-none">
    {/* Handle */}
    <div className="w-4 h-16 bg-slate-400 rounded-full shadow-sm"></div>
    {/* Wires */}
    <div className="w-10 h-16 border-2 border-slate-500 rounded-b-full rounded-t-lg relative mt-[-4px]">
      <div className="absolute inset-0 border-2 border-slate-500 rounded-b-full rounded-t-lg transform rotate-45"></div>
      <div className="absolute inset-0 border-2 border-slate-500 rounded-b-full rounded-t-lg transform -rotate-45"></div>
    </div>
  </div>
);

// --- Step 3/4 Assets (45 degree view Cake) ---

export const RoundCakeBase = ({ size = "w-64 h-64" }: { size?: string }) => (
  <div className={`${size} bg-[#fcd34d] rounded-full shadow-xl border-4 border-[#d97706] relative`}>
    <div className="absolute inset-0 rounded-full border-8 border-[#fbbf24] opacity-50"></div>
    <div className="absolute inset-0 bg-[radial-gradient(circle,_#b45309_1px,_transparent_1px)] [background-size:12px_12px] opacity-20"></div>
  </div>
);

// 45度视角的蛋糕胚
export const CakeBase45 = ({ size = "w-64 h-64" }: { size?: string }) => (
  <div 
    className={`${size} relative`}
    style={{
      transform: 'perspective(800px) rotateX(45deg)',
      transformStyle: 'preserve-3d'
    }}
  >
    {/* 顶部圆形 */}
    <div className="absolute inset-0 bg-[#fcd34d] rounded-full shadow-xl border-4 border-[#d97706] relative">
      <div className="absolute inset-0 rounded-full border-8 border-[#fbbf24] opacity-50"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle,_#b45309_1px,_transparent_1px)] [background-size:12px_12px] opacity-20"></div>
    </div>
    {/* 侧面（椭圆） */}
    <div 
      className="absolute bg-[#eab308] border-4 border-[#d97706]"
      style={{
        width: '100%',
        height: '20%',
        bottom: '-10%',
        borderRadius: '50%',
        transform: 'rotateX(90deg)',
        transformOrigin: 'center bottom'
      }}
    ></div>
  </div>
);

// 裱花袋组件
export const PipingBag = ({ isActive }: { isActive?: boolean }) => (
  <div className={`relative transition-transform ${isActive ? 'scale-110' : ''}`}>
    <div className="w-16 h-24 bg-pink-200 rounded-t-full rounded-b-lg relative overflow-hidden border-2 border-pink-300 shadow-md">
      {/* 三角形顶部 */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-r-[8px] border-t-[16px] border-t-pink-300"></div>
      {/* 装饰线条 */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 w-8 h-1 bg-pink-400 rounded-full"></div>
      <div className="absolute top-8 left-1/2 -translate-x-1/2 w-6 h-1 bg-pink-400 rounded-full"></div>
      {/* 底部开口 */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-pink-500 rounded-full"></div>
    </div>
    {/* 挤出的奶油效果 */}
    {isActive && (
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-8 bg-pink-200 rounded-full animate-pulse"></div>
    )}
  </div>
);
