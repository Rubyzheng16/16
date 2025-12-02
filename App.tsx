
import React, { useState, useEffect, useRef } from 'react';
import { GameStage, Decoration, FRUITS, Ingredient, DECORATIONS_LIST } from './types';
import { Button } from './components/Button';
import { 
  RawCake, BakedCake, Oven, 
  TopDownBowl, MilkCarton, WhiskTool, RoundCakeBase, CakeBase45, PipingBag
} from './components/GameAssets';
import { SpeechBubble } from './components/SpeechBubble';
import { RefreshCw, ChefHat, Check, ArrowRight, Play, RotateCcw, Upload } from 'lucide-react';

const App: React.FC = () => {
  const [stage, setStage] = useState<GameStage>(GameStage.START);
  
  // --- Stage 1: Baking ---
  const [bakeProgress, setBakeProgress] = useState(0);
  const [isBaking, setIsBaking] = useState(false);

  // --- Stage 2: Mixing ---
  const [hasMilk, setHasMilk] = useState(false);
  const [selectedFruit, setSelectedFruit] = useState<Ingredient | null>(null);
  const [mixProgress, setMixProgress] = useState(0);
  const [bowlRect, setBowlRect] = useState<DOMRect | null>(null);
  const bowlRef = useRef<HTMLDivElement>(null);
  const [stage2Decorations, setStage2Decorations] = useState<Decoration[]>([]);
  // 搅拌角度跟踪
  const mixAngleRef = useRef<{ lastAngle: number | null; totalAngle: number }>({ lastAngle: null, totalAngle: 0 });

  // --- Stage 3: Frosting (Canvas) ---
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPainting, setIsPainting] = useState(false);
  const [paintProgress, setPaintProgress] = useState(0); // crude measure of coverage
  const [hasPipingBag, setHasPipingBag] = useState(false);
  const [isSqueezing, setIsSqueezing] = useState(false);
  const cakeContainerRef = useRef<HTMLDivElement>(null);
  const [canvasImageData, setCanvasImageData] = useState<string | null>(null); // 保存canvas内容

  // --- Stage 4: Decorating ---
  const [decorations, setDecorations] = useState<Decoration[]>([]);

  // --- Global Drag State ---
  const [dragItem, setDragItem] = useState<{ type: string, id: string, emoji?: string } | null>(null);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });

  // --- Table Mat (桌垫) ---
  const [tableMatImage, setTableMatImage] = useState<string | null>(null);
  // 蛋糕胚图片路径（开发者提供的素材）
  const cakeBaseImagePath = '/cake-base.png'; // 假设图片在public文件夹中

  // --- Character Images (人物图片) ---
  // 存储5张人物图片，对应5个步骤（BAKE, MIX, FROST, DECORATE, FINISH）
  const [characterImages, setCharacterImages] = useState<(string | null)[]>([null, null, null, null, null]);

  // 每个步骤的提示文本
  const stageMessages: { [key in GameStage]?: string } = {
    [GameStage.BAKE]: '点击按钮开始烘烤蛋糕吧！等待进度条完成～',
    [GameStage.MIX]: '把牛奶和水果拖到碗里，然后用打蛋器搅拌！',
    [GameStage.FROST]: '拿起裱花袋，在蛋糕上拖动来涂抹奶油！',
    [GameStage.DECORATE]: '选择你喜欢的装饰，拖到蛋糕上吧！',
    [GameStage.FINISH]: '恭喜你完成了美味的蛋糕！太棒了！😋',
  };

  // 步骤到图片索引的映射
  const getCharacterImageIndex = (stage: GameStage): number => {
    switch (stage) {
      case GameStage.BAKE: return 0;
      case GameStage.MIX: return 1;
      case GameStage.FROST: return 2;
      case GameStage.DECORATE: return 3;
      case GameStage.FINISH: return 4;
      default: return -1;
    }
  };

  // --------------------------------------------------------------------------
  // GLOBAL INPUT HANDLERS
  // --------------------------------------------------------------------------

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });

      // LOGIC: 裱花袋拖拽时，如果在蛋糕上就自动激活并可以涂抹
      if (dragItem?.type === 'pipingBag' && stage === GameStage.FROST && cakeContainerRef.current) {
        const rect = cakeContainerRef.current.getBoundingClientRect();
        const isOverCake = (
          e.clientX >= rect.left && 
          e.clientX <= rect.right && 
          e.clientY >= rect.top && 
          e.clientY <= rect.bottom
        );
        
        if (isOverCake) {
          // 自动激活裱花袋
          if (!hasPipingBag) {
            setHasPipingBag(true);
          }
        }
      }

      // LOGIC: Mixing with Whisk - 需要搅动两圈
      if (dragItem?.type === 'whisk' && stage === GameStage.MIX && hasMilk && selectedFruit) {
        if (bowlRef.current) {
          const rect = bowlRef.current.getBoundingClientRect();
          // Check if cursor inside bowl
          const dx = e.clientX - (rect.left + rect.width / 2);
          const dy = e.clientY - (rect.top + rect.height / 2);
          const dist = Math.sqrt(dx*dx + dy*dy);
          
          if (dist < 100) { // Inside bowl radius
            // 计算当前角度
            const currentAngle = Math.atan2(dy, dx) * (180 / Math.PI);
            
            if (mixAngleRef.current.lastAngle !== null) {
              // 计算角度差
              let angleDiff = currentAngle - mixAngleRef.current.lastAngle;
              
              // 处理角度跨越-180/180边界的情况
              if (angleDiff > 180) angleDiff -= 360;
              if (angleDiff < -180) angleDiff += 360;
              
              // 累计角度（只计算顺时针或逆时针，取绝对值）
              mixAngleRef.current.totalAngle += Math.abs(angleDiff);
              
              // 两圈 = 720度
              const requiredAngle = 720;
              const progressRatio = Math.min(mixAngleRef.current.totalAngle / requiredAngle, 1);
              
              // 只有当累计角度达到要求时，进度才能达到100%
              setMixProgress(prev => {
                const newProgress = progressRatio * 100;
                return Math.min(newProgress, 100);
              });
            }
            
            mixAngleRef.current.lastAngle = currentAngle;
          } else {
            // 离开碗时重置角度跟踪（但保留累计角度）
            mixAngleRef.current.lastAngle = null;
          }
        }
      } else {
        // 没有在搅拌时重置角度跟踪
        mixAngleRef.current.lastAngle = null;
      }
    };

    const handleUp = (e: PointerEvent) => {
      if (!dragItem) return;

      // LOGIC: Dropping Items in Bowl (Stage 2)
      if (stage === GameStage.MIX && bowlRef.current) {
        const rect = bowlRef.current.getBoundingClientRect();
        const isOverBowl = (
          e.clientX >= rect.left && 
          e.clientX <= rect.right && 
          e.clientY >= rect.top && 
          e.clientY <= rect.bottom
        );

        if (isOverBowl) {
          if (dragItem.type === 'milk') {
            handlePourMilk();
          } else if (dragItem.type === 'fruit') {
            const fruit = FRUITS.find(f => f.id === dragItem.id);
            if (fruit) setSelectedFruit(fruit);
          } else if (dragItem.type === 'deco') {
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            setStage2Decorations(prev => [...prev, {
              id: Date.now(),
              emoji: dragItem.emoji || '❓',
              x,
              y,
              scale: 1 + Math.random() * 0.5
            }]);
          }
        }
      }

      // LOGIC: Dropping Piping Bag on Cake (Stage 3) - 不再需要，改为实时检测
      // 移除这个逻辑，改为在拖拽过程中实时检测

      // LOGIC: Dropping Decorations on Cake (Stage 4)
      if (stage === GameStage.DECORATE) {
        // Find the cake container logic
        const cakeContainer = document.getElementById('cake-canvas-container');
        if (cakeContainer) {
           const rect = cakeContainer.getBoundingClientRect();
           if (
             e.clientX >= rect.left && 
             e.clientX <= rect.right && 
             e.clientY >= rect.top && 
             e.clientY <= rect.bottom
           ) {
              const x = e.clientX - rect.left;
              const y = e.clientY - rect.top;
              addDecoration(dragItem.emoji || '❓', x, y);
           }
        }
      }

      setDragItem(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [dragItem, stage, hasMilk, selectedFruit]);

  // --------------------------------------------------------------------------
  // STAGE SPECIFIC LOGIC
  // --------------------------------------------------------------------------

  // --- Stage 1: Baking ---
  useEffect(() => {
    let interval: any;
    if (isBaking && stage === GameStage.BAKE) {
      interval = setInterval(() => {
        setBakeProgress((prev) => {
          if (prev >= 100) {
            setIsBaking(false);
            clearInterval(interval);
            return 100;
          }
          return prev + 1;
        });
      }, 50);
    }
    return () => clearInterval(interval);
  }, [isBaking, stage]);

  // --- Stage 2: Mixing ---
  const handlePourMilk = () => {
    if (hasMilk) return;
    setHasMilk(true);
  };

  // --- Stage 3: Frosting ---
  const paint = (e: React.PointerEvent) => {
    if (!isPainting || !canvasRef.current || !isSqueezing) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.fillStyle = selectedFruit?.color || '#ffd1dc';
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2); // 画笔粗细改为8
    ctx.fill();

    // 保存canvas内容
    setCanvasImageData(canvasRef.current.toDataURL());

    // Crude progress tracking
    if (Math.random() > 0.8) {
       setPaintProgress(prev => Math.min(prev + 2, 100));
    }
  };

  // --- Stage 4: Decorating ---
  const addDecoration = (emoji: string, x: number, y: number) => {
    setDecorations(prev => [...prev, {
      id: Date.now(),
      emoji,
      x,
      y,
      scale: 1 + Math.random() * 0.5 // varied sizes
    }]);
  };

  const handleReset = () => {
    setStage(GameStage.START);
    setBakeProgress(0);
    setHasMilk(false);
    setSelectedFruit(null);
    setMixProgress(0);
    mixAngleRef.current = { lastAngle: null, totalAngle: 0 };
    setPaintProgress(0);
    setDecorations([]);
    setStage2Decorations([]);
    setHasPipingBag(false);
    setIsSqueezing(false);
    setCanvasImageData(null);
    // 不重置桌垫图片和人物图片，让用户可以继续使用
    // Clear canvas
    if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        ctx?.clearRect(0,0, 400, 400);
    }
  };

  // --------------------------------------------------------------------------
  // RENDERS
  // --------------------------------------------------------------------------

  const handleTableMatUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setTableMatImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCharacterImageUpload = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCharacterImages(prev => {
          const newImages = [...prev];
          newImages[index] = event.target?.result as string;
          return newImages;
        });
      };
      reader.readAsDataURL(file);
    }
  };


  const renderStart = () => (
    <div className="flex flex-col items-center animate-float">
      <div className="bg-white p-8 rounded-3xl shadow-xl border-4 border-pink-200 text-center max-w-md">
        <h1 className="text-5xl font-bold text-pink-500 mb-4 font-[Fredoka]">ケーキメーカー</h1>
        <p className="text-gray-500 text-lg mb-8">おいしい丸いケーキを一から作りましょう！</p>
        <div className="flex justify-center gap-4 text-5xl mb-8">
            <span>🍰</span><span>🍓</span><span>🥣</span>
        </div>
        
        {/* 桌垫图片上传 */}
        <div className="mb-6">
          <label className="block text-sm font-bold text-slate-700 mb-2">桌垫画像をアップロード（オプション）</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleTableMatUpload}
            className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-pink-100 file:text-pink-700 hover:file:bg-pink-200"
          />
        </div>

        {/* 人物图片上传 - 5张 */}
        <div className="mb-6">
          <label className="block text-sm font-bold text-slate-700 mb-3">人物画像をアップロード（オプション）</label>
          <div className="space-y-3">
            {[0, 1, 2, 3, 4].map((index) => (
              <div key={index} className="flex items-center gap-3">
                <span className="text-xs font-bold text-slate-600 w-20">步骤{index + 1}:</span>
                <label className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-2 text-sm text-slate-500 hover:text-pink-500 transition-colors">
                    <Upload size={14} />
                    <span className="text-xs">
                      {characterImages[index] ? '✓ 已上传' : '点击上传'}
                    </span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleCharacterImageUpload(index, e)}
                    className="hidden"
                  />
                </label>
                {characterImages[index] && (
                  <img 
                    src={characterImages[index]!} 
                    alt={`Character ${index + 1}`} 
                    className="w-12 h-12 object-contain rounded-lg border-2 border-pink-200"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <Button onClick={() => setStage(GameStage.BAKE)} className="text-xl px-12 py-4">
          <Play fill="currentColor" className="inline mr-2"/> ゲーム開始
        </Button>
      </div>
    </div>
  );

  const renderBake = () => {
    const imageIndex = getCharacterImageIndex(GameStage.BAKE);
    const characterImage = imageIndex >= 0 ? characterImages[imageIndex] : null;
    
    return (
      <div className="flex flex-col items-center space-y-8 relative">
        <h2 className="text-3xl font-bold text-slate-700">ステップ1: ケーキを焼く</h2>
        
        <div className="flex flex-row items-center gap-4 relative">
          {/* 人物图片和对话框 */}
          {characterImage && (
            <div className="relative">
              <img 
                src={characterImage} 
                alt="Character" 
                className="w-64 h-64 object-contain drop-shadow-lg select-none"
                style={{ imageRendering: 'auto', userSelect: 'none', pointerEvents: 'none' }}
                draggable={false}
              />
              <SpeechBubble 
                message={stageMessages[GameStage.BAKE] || ''} 
                position="left"
              />
            </div>
          )}

          <div className="flex flex-col items-center">
            <Oven isOpen={!isBaking} isBaking={isBaking}>
               {bakeProgress < 50 ? <RawCake /> : <BakedCake />}
            </Oven>
            <div className="w-64 h-4 bg-slate-200 rounded-full overflow-hidden mt-4">
              <div className="h-full bg-orange-400 transition-all" style={{ width: `${bakeProgress}%` }}></div>
            </div>
            <div className="flex gap-4 mt-4">
              {bakeProgress === 0 && <Button onClick={() => setIsBaking(true)}>オーブンを開始</Button>}
              {bakeProgress === 100 && (
                <Button onClick={() => setStage(GameStage.MIX)} variant="success">
                  次のステップ <ArrowRight className="inline ml-2"/>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderMix = () => {
    const imageIndex = getCharacterImageIndex(GameStage.MIX);
    const characterImage = imageIndex >= 0 ? characterImages[imageIndex] : null;
    
    return (
      <div className="flex flex-col items-center w-full max-w-5xl relative">
        <h2 className="text-3xl font-bold text-slate-700 mb-2">ステップ2: 生地を混ぜる</h2>
        <p className="text-slate-500 mb-4">牛乳とフルーツをボウルにドラッグして、泡立て器で混ぜましょう！</p>
        
        {/* 横着的工具栏 - 在碗的上面（不包含打蛋器） */}
        <div className="flex flex-row items-center justify-center gap-4 w-full mb-6 bg-white p-4 rounded-xl shadow-md border-2 border-pink-100">
          {/* Milk */}
          <div 
            className={`cursor-grab active:cursor-grabbing p-2 hover:bg-blue-50 rounded-lg transition-all ${hasMilk ? 'opacity-50 grayscale' : ''}`}
            onPointerDown={(e) => {
              if(hasMilk) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              setDragItem({ type: 'milk', id: 'milk' });
            }}
          >
            <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center text-3xl border-2 border-blue-200">🥛</div>
            <div className="text-center text-xs font-bold text-slate-500 mt-1">牛乳</div>
          </div>

          {/* Fruits */}
          {FRUITS.map(f => (
            <div 
              key={f.id}
              className={`cursor-grab active:cursor-grabbing p-2 hover:bg-pink-50 rounded-lg transition-all ${selectedFruit ? 'opacity-50 grayscale' : ''}`}
              onPointerDown={() => {
                if(selectedFruit) return;
                setDragItem({ type: 'fruit', id: f.id });
              }}
            >
              <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center text-3xl border-2 border-pink-200">{f.emoji}</div>
              <div className="text-center text-xs font-bold text-slate-500 mt-1">{f.label}</div>
            </div>
          ))}
        </div>

        {/* 碗和打蛋器区域 */}
        <div className="flex flex-row items-center justify-center gap-4 mb-4 relative">
          {/* 人物图片和对话框 */}
          {characterImage && (
            <div className="relative">
              <img 
                src={characterImage} 
                alt="Character" 
                className="w-64 h-64 object-contain drop-shadow-lg select-none"
                style={{ imageRendering: 'auto', userSelect: 'none', pointerEvents: 'none' }}
                draggable={false}
              />
              <SpeechBubble 
                message={stageMessages[GameStage.MIX] || ''} 
                position="left"
              />
            </div>
          )}

        {/* The Bowl Area */}
        <div className="relative" ref={bowlRef}>
         <TopDownBowl 
           hasMilk={hasMilk} 
           fruitEmoji={selectedFruit?.emoji || null} 
           mixProgress={mixProgress}
           targetColor={selectedFruit?.color || '#fff'}
         />
         {/* Stage 2 Decorations */}
         {stage2Decorations.map(d => (
           <div 
             key={d.id}
             className="absolute text-2xl select-none pointer-events-none"
             style={{ 
               left: d.x, 
               top: d.y, 
               transform: `translate(-50%, -50%) scale(${d.scale})`,
               zIndex: 30
             }}
           >
             {d.emoji}
           </div>
         ))}
         {/* Instructions overlay */}
         {mixProgress === 0 && hasMilk && selectedFruit && (
           <div className="absolute -top-12 left-1/2 -translate-x-1/2 whitespace-nowrap bg-yellow-100 px-4 py-1 rounded-full text-yellow-800 font-bold animate-bounce">
             泡立て器をここにドラッグしてください！ 👇
           </div>
         )}
        </div>

        {/* Whisk Tool - 放在碗的旁边 */}
        <div 
          className="cursor-grab active:cursor-grabbing p-2 hover:bg-slate-50 rounded-lg bg-white rounded-xl shadow-md border-2 border-pink-100"
          onPointerDown={() => setDragItem({ type: 'whisk', id: 'whisk' })}
        >
          <div className="w-16 h-24 bg-slate-100 rounded-lg flex items-center justify-center border-2 border-slate-200">
            <WhiskTool />
          </div>
          <div className="text-center text-xs font-bold text-slate-500 mt-1">泡立て器</div>
        </div>
      </div>

      {/* Progress Bar - 往上移 */}
      <div className="h-4 w-96 bg-slate-200 rounded-full overflow-hidden mb-4">
         <div className="h-full bg-green-400 transition-all" style={{ width: `${mixProgress}%` }}></div>
      </div>

      {mixProgress >= 100 && (
        <Button onClick={() => setStage(GameStage.FROST)} variant="success" className="animate-bounce">
          生地の準備完了！次へ <ArrowRight className="inline ml-2"/>
        </Button>
      )}
    </div>
    );
  };

  const renderFrost = () => {
    const imageIndex = getCharacterImageIndex(GameStage.FROST);
    const characterImage = imageIndex >= 0 ? characterImages[imageIndex] : null;
    
    return (
      <div className="flex flex-col items-center w-full max-w-4xl relative">
        <h2 className="text-3xl font-bold text-slate-700 mb-2">ステップ3: ケーキにクリームを塗る</h2>
        <p className="text-slate-500 mb-4">裱花袋をクリックして、ケーキの上でドラッグしてクリームを絞り出しましょう！</p>
        
        <div className="flex flex-row items-center gap-8 w-full justify-center relative">
          {/* 人物图片和对话框 */}
          {characterImage && (
            <div className="relative">
              <img 
                src={characterImage} 
                alt="Character" 
                className="w-64 h-64 object-contain drop-shadow-lg"
                style={{ imageRendering: 'auto' }}
              />
              <SpeechBubble 
                message={stageMessages[GameStage.FROST] || ''} 
                position="left"
              />
            </div>
          )}

        {/* Piping Bag Shelf */}
        {!hasPipingBag && (
          <div className="flex flex-col gap-4 bg-white p-4 rounded-xl shadow-md border-2 border-pink-100">
            <div 
              className="cursor-grab active:cursor-grabbing p-2 hover:bg-pink-50 rounded-lg"
              onPointerDown={() => {
                setDragItem({ type: 'pipingBag', id: 'pipingBag' });
                // 点击裱花袋后立即激活，不需要先拖到蛋糕上
                setHasPipingBag(true);
              }}
            >
              <div className="w-16 h-24 bg-pink-100 rounded-lg flex items-center justify-center border-2 border-pink-200">
                <PipingBag />
              </div>
              <div className="text-center text-xs font-bold text-slate-500 mt-1">裱花袋</div>
            </div>
          </div>
        )}

        {/* Cake Area - 直接使用素材图片 */}
        <div 
          ref={cakeContainerRef}
          className="relative w-[400px] h-[400px] cursor-crosshair touch-none select-none flex items-center justify-center"
        >
          {/* Background Cake Base - 使用素材图片 */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
            <img 
              src={cakeBaseImagePath} 
              alt="Cake Base" 
              className="w-[320px] h-[320px] object-contain"
              onError={(e) => {
                // 如果图片加载失败，使用fallback
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>

          {/* Canvas Layer for frosting - 只要拿起裱花袋就显示，不需要先拖到蛋糕上 */}
          {(hasPipingBag || dragItem?.type === 'pipingBag') && (
            <canvas
              ref={canvasRef}
              width={400}
              height={400}
              className="absolute inset-0 z-10"
              onPointerDown={(e) => { 
                setIsPainting(true); 
                setIsSqueezing(true);
                paint(e); 
              }}
              onPointerUp={() => {
                setIsPainting(false);
                setIsSqueezing(false);
              }}
              onPointerLeave={() => {
                setIsPainting(false);
                setIsSqueezing(false);
              }}
              onPointerMove={paint}
            />
          )}
        </div>
      </div>

      <div className="mt-4 flex gap-4">
        {hasPipingBag && (
          <Button onClick={() => {
             // Clear canvas
             const ctx = canvasRef.current?.getContext('2d');
             ctx?.clearRect(0,0,400,400);
             setPaintProgress(0);
          }} variant="secondary">クリア</Button>
        )}
        
        {hasPipingBag && paintProgress > 20 && (
          <Button onClick={() => setStage(GameStage.DECORATE)} variant="success">
            デコレーション！ <ArrowRight className="inline ml-2"/>
          </Button>
        )}
      </div>
    </div>
    );
  };

  const renderDecorate = () => {
    const imageIndex = getCharacterImageIndex(GameStage.DECORATE);
    const characterImage = imageIndex >= 0 ? characterImages[imageIndex] : null;
    
    return (
      <div className="flex flex-col items-center w-full max-w-5xl relative">
        <h2 className="text-3xl font-bold text-slate-700 mb-2">ステップ4: デコレーション</h2>
        <p className="text-slate-500 mb-6">トッピングをケーキにドラッグしてください。</p>
        
        <div className="flex flex-col md:flex-row items-start gap-4 relative w-full">
        {/* Sidebar */}
        <div className="w-full md:w-48 bg-white p-4 rounded-xl shadow-lg border-2 border-pink-100 max-h-[400px] overflow-y-auto grid grid-cols-3 gap-2">
           {DECORATIONS_LIST.map((emoji, idx) => (
             <div 
               key={idx}
               className="text-3xl p-2 cursor-grab hover:bg-pink-50 rounded-lg flex justify-center items-center select-none"
               onPointerDown={() => setDragItem({ type: 'deco', id: `d-${idx}`, emoji })}
             >
               {emoji}
             </div>
           ))}
        </div>

        {/* Cake View - 使用素材图片 */}
        <div 
          id="cake-canvas-container" 
          className="relative w-[320px] h-[320px] flex items-center justify-center overflow-hidden"
        >
           {/* 蛋糕胚素材图片 */}
           <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
              <img 
                src={cakeBaseImagePath} 
                alt="Cake Base" 
                className="w-[280px] h-[280px] object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
           </div>
           {/* Canvas层（显示挤出的奶油）- 保持原尺寸400x400，居中显示 */}
           {canvasImageData && (
             <img 
               src={canvasImageData} 
               alt="Frosting" 
               className="absolute z-10 pointer-events-none"
               style={{
                 width: '400px',
                 height: '400px',
                 left: '50%',
                 top: '50%',
                 transform: 'translate(-50%, -50%)',
                 objectFit: 'contain'
               }}
             />
           )}

           {/* Decorations Layer */}
           {decorations.map(d => (
             <div 
               key={d.id}
               className="absolute text-3xl select-none z-20"
               style={{ 
                 left: d.x, 
                 top: d.y, 
                 transform: `translate(-50%, -50%) scale(${d.scale})`
               }}
             >
               {d.emoji}
             </div>
           ))}
        </div>

        {/* 人物图片和对话框 - 放在右边 */}
        {characterImage && (
          <div className="relative">
            <img 
              src={characterImage} 
              alt="Character" 
              className="w-64 h-64 object-contain drop-shadow-lg select-none"
              style={{ imageRendering: 'auto', userSelect: 'none', pointerEvents: 'none' }}
              draggable={false}
            />
            <SpeechBubble 
              message={stageMessages[GameStage.DECORATE] || ''} 
              position="bottom"
              isHorizontal={true}
            />
          </div>
        )}
      </div>

      <Button onClick={() => setStage(GameStage.FINISH)} variant="success" className="mt-8 px-8">
        ケーキ完成！ <Check className="inline ml-2"/>
      </Button>
    </div>
    );
  };

  const renderFinish = () => {
    const imageIndex = getCharacterImageIndex(GameStage.FINISH);
    const characterImage = imageIndex >= 0 ? characterImages[imageIndex] : null;
    
    return (
      <div className="flex flex-col items-center relative">
        <h1 className="text-6xl mb-4">🎉</h1>
        <h2 className="text-4xl font-bold text-pink-600 mb-8">ケーキの傑作！</h2>
        
        <div className="flex flex-row items-center gap-4 mb-8 relative">
          {/* 人物图片和对话框 */}
          {characterImage && (
            <div className="relative">
              <img 
                src={characterImage} 
                alt="Character" 
                className="w-80 h-80 object-contain drop-shadow-lg select-none"
                style={{ imageRendering: 'auto', userSelect: 'none', pointerEvents: 'none' }}
                draggable={false}
              />
              <SpeechBubble 
                message={stageMessages[GameStage.FINISH] || ''} 
                position="left"
              />
            </div>
          )}
        
          <div className="relative w-[320px] h-[320px]">
          <div className="w-full h-full relative flex items-center justify-center">
             {/* 蛋糕胚素材图片 */}
             <img 
               src={cakeBaseImagePath} 
               alt="Cake Base" 
               className="w-[280px] h-[280px] object-contain z-0"
               onError={(e) => {
                 e.currentTarget.style.display = 'none';
               }}
             />
             {/* Canvas层（显示挤出的奶油）- 保持原尺寸400x400，居中显示 */}
             {canvasImageData && (
               <img 
                 src={canvasImageData} 
                 alt="Frosting" 
                 className="absolute z-10"
                 style={{
                   width: '400px',
                   height: '400px',
                   left: '50%',
                   top: '50%',
                   transform: 'translate(-50%, -50%)',
                   objectFit: 'contain'
                 }}
               />
             )}
             {/* 装饰层 - 保留玩家装饰的样式 */}
             {decorations.map(d => (
               <div 
                 key={d.id}
                 className="absolute text-3xl z-20"
                 style={{ 
                   left: d.x, 
                   top: d.y, 
                   transform: `translate(-50%, -50%) scale(${d.scale})`
                 }}
               >
                 {d.emoji}
               </div>
             ))}
          </div>
        </div>
        </div>

        <Button onClick={handleReset} variant="primary">
          <RotateCcw className="inline mr-2"/> もう一度遊ぶ
        </Button>
      </div>
    );
  };

  // --------------------------------------------------------------------------
  // MAIN RENDER
  // --------------------------------------------------------------------------

  return (
    <div 
      className={`min-h-screen w-full flex flex-col items-center overflow-hidden touch-none ${!tableMatImage ? 'bg-gingham' : 'bg-gingham'}`}
    >
      
      {/* Header */}
      <header className="w-full bg-white/80 backdrop-blur-sm p-4 shadow-sm border-b border-pink-100 flex justify-between items-center z-40">
        <div className="flex items-center space-x-2">
          <div className="bg-pink-500 text-white p-2 rounded-lg shadow-sm">
             <ChefHat size={24} />
          </div>
          <span className="font-bold text-xl text-pink-600 hidden sm:block font-[Fredoka]">いちごキッチン</span>
        </div>
        {stage !== GameStage.START && (
          <button onClick={handleReset} className="text-slate-400 hover:text-pink-500 font-bold text-sm">
            リスタート
          </button>
        )}
      </header>

      {/* Main Game Area */}
      <main className="flex-1 w-full max-w-6xl p-6 flex flex-col items-center justify-center relative z-0">
        {/* 桌垫 - 只显示在器材下方，大小更大，大于第二部分装饰的部分 */}
        {tableMatImage && (stage === GameStage.BAKE || stage === GameStage.MIX || stage === GameStage.FROST || stage === GameStage.DECORATE) && (
          <div 
            className="absolute z-0"
            style={{
              width: '600px',
              height: '600px',
              backgroundImage: `url(${tableMatImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              borderRadius: '8px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
            }}
          />
        )}
        <div className="relative z-10">
          {stage === GameStage.START && renderStart()}
          {stage === GameStage.BAKE && renderBake()}
          {stage === GameStage.MIX && renderMix()}
          {stage === GameStage.FROST && renderFrost()}
          {stage === GameStage.DECORATE && renderDecorate()}
          {stage === GameStage.FINISH && renderFinish()}
        </div>
      </main>

      {/* Draggable Item Layer (Follows Cursor) */}
      {dragItem && (
        <div 
          className="fixed pointer-events-none z-50 text-6xl drop-shadow-2xl transition-transform"
          style={{ 
            left: cursorPos.x, 
            top: cursorPos.y,
            transform: 'translate(-50%, -50%) rotate(10deg)'
          }}
        >
          {dragItem.type === 'milk' && (
             <div className="text-6xl">🥛</div>
          )}
          {dragItem.type === 'fruit' && (
             <span>{FRUITS.find(f => f.id === dragItem.id)?.emoji}</span>
          )}
          {dragItem.type === 'whisk' && (
             <div className="transform -rotate-12"><WhiskTool /></div>
          )}
          {dragItem.type === 'deco' && (
             <span>{dragItem.emoji}</span>
          )}
          {dragItem.type === 'pipingBag' && (
             <div><PipingBag isActive={true} /></div>
          )}
        </div>
      )}

    </div>
  );
};

export default App;
