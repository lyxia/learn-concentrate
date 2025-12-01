import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Coins } from 'lucide-react';
import { PlantStage } from '../types';
import { PlantVisual } from './PlantVisual';

// 使用 requestAnimationFrame 实现流畅的数字动画
const useAnimatedNumber = (
  targetValue: number,
  duration: number = 1500,
  enabled: boolean = false
) => {
  const [value, setValue] = useState(targetValue);
  const startValueRef = useRef(targetValue);
  const startTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) {
      setValue(targetValue);
      return;
    }

    startValueRef.current = value;
    startTimeRef.current = null;

    const animate = (currentTime: number) => {
      if (startTimeRef.current === null) {
        startTimeRef.current = currentTime;
      }

      const elapsed = currentTime - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);

      // 使用 easeOutQuad 缓动函数，让动画更自然
      const easeProgress = 1 - (1 - progress) * (1 - progress);

      const currentValue = Math.floor(
        startValueRef.current + (targetValue - startValueRef.current) * easeProgress
      );
      setValue(currentValue);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [targetValue, duration, enabled]);

  return value;
};

interface CompletedViewProps {
  aiMessage: string;
  previousCoins: number;      // 摇树前的金币数
  earnedCoins: number | null; // 本次获得的金币（摇树后才有值）
  onShakeTree: () => void;
  onCollectCoins: () => void;
  isShaking: boolean;
}

export const CompletedView: React.FC<CompletedViewProps> = ({
  aiMessage,
  previousCoins,
  earnedCoins,
  onShakeTree,
  onCollectCoins,
  isShaking,
}) => {
  // 动画状态
  const [showCoinScatter, setShowCoinScatter] = useState(false);
  const [showCoinToast, setShowCoinToast] = useState(false);
  const [showFlyingCoins, setShowFlyingCoins] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  // 计算目标金币数
  const targetCoins = earnedCoins !== null ? previousCoins + earnedCoins : previousCoins;

  // 使用 requestAnimationFrame 动画 hook
  const displayedCoins = useAnimatedNumber(
    isAnimating ? targetCoins : previousCoins,
    1500, // 动画持续 1.5 秒
    isAnimating
  );

  // 处理摇树
  const handleShake = () => {
    if (earnedCoins !== null || isShaking) return;

    setShowCoinScatter(true);
    onShakeTree();

    // 1.5秒后隐藏飞散动画
    setTimeout(() => {
      setShowCoinScatter(false);
    }, 1500);
  };

  // 当获得金币后显示提示
  useEffect(() => {
    if (earnedCoins !== null && !showCoinToast) {
      setShowCoinToast(true);
      setTimeout(() => {
        setShowCoinToast(false);
      }, 3000);
    }
  }, [earnedCoins]);

  // 处理收集金币
  const handleCollect = () => {
    if (earnedCoins === null || isAnimating) return;

    setShowFlyingCoins(true);
    setIsAnimating(true);

    // 动画完成后回调
    setTimeout(() => {
      setShowFlyingCoins(false);
      onCollectCoins();
    }, 2000);
  };

  return (
    <div className="flex flex-col min-h-screen bg-yellow-50 items-center justify-center p-6 text-center space-y-6">
      <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-xl border-4 border-yellow-200 relative overflow-hidden">

        {/* 金库显示 */}
        <div className="absolute top-4 right-4 bg-yellow-100 px-3 py-1 rounded-full flex items-center gap-1 text-yellow-800 font-bold border border-yellow-200 shadow-sm z-10">
          <Coins size={16} />
          <span>{displayedCoins}</span>
        </div>

        {/* Header */}
        <div className="mb-6">
          <h2 className="text-3xl font-extrabold text-gray-800 mb-2">收获完成！</h2>
          <p className="text-gray-600 text-lg">{aiMessage || "你专注了10分钟！"}</p>
        </div>

        {/* Interactive Plant Area */}
        <div className="relative h-64 w-full flex items-center justify-center mb-6">
          {/* Plant Visual */}
          <div
            onClick={handleShake}
            className={`w-56 h-56 cursor-pointer transition-transform ${isShaking ? 'animate-shake' : 'hover:scale-105'}`}
          >
            <PlantVisual stage={PlantStage.FLOWER} type="money-tree" />
          </div>

          {/* 金币飞散动画 */}
          {showCoinScatter && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ marginTop: '-20px' }}>
              <div className="relative">
                {[1,2,3,4,5,6,7,8,9,10,11,12].map((i) => (
                  <div key={i} className={`absolute coin-scatter-${((i - 1) % 8) + 1}`}>
                    <svg width="28" height="28" viewBox="0 0 20 20">
                      <circle cx="10" cy="10" r="9" fill="#FFD700" stroke="#DAA520" strokeWidth="1.5" />
                      <rect x="6" y="6" width="8" height="8" fill="none" stroke="#B8860B" strokeWidth="1.5" />
                    </svg>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Click Hint */}
          {earnedCoins === null && !isShaking && (
            <div className="absolute top-0 right-4 bg-yellow-400 text-yellow-900 text-sm font-bold px-3 py-1 rounded-full animate-bounce shadow-md border-2 border-white">
              👆 点我摇一摇！
            </div>
          )}
        </div>

        {/* 只有获得金币后才显示按钮 */}
        {earnedCoins !== null && (
          <div className="relative">
            <button
              onClick={handleCollect}
              disabled={showFlyingCoins}
              className="w-full bg-green-500 hover:bg-green-600 disabled:bg-green-400 text-white font-bold py-4 rounded-xl shadow-lg transition text-xl flex items-center justify-center gap-2"
            >
              获取{earnedCoins}个金币，存入金库
            </button>

            {/* 金币飞向金库动画 */}
            {showFlyingCoins && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                {[1,2,3,4,5].map((i) => (
                  <div key={i} className={`absolute coin-fly-${i}`}>
                    <svg width="24" height="24" viewBox="0 0 20 20">
                      <circle cx="10" cy="10" r="9" fill="#FFD700" stroke="#DAA520" strokeWidth="1.5" />
                      <rect x="6" y="6" width="8" height="8" fill="none" stroke="#B8860B" strokeWidth="1.5" />
                    </svg>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
