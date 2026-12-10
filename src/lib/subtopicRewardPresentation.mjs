// Trust the server receipt, never compute a displayed balance from local progress.
export function rewardPresentation(reward){
  const p=reward?.celebration;
  if(reward?.status!=="awarded"||!p||typeof p.receipt!=="string"||!p.receipt||
     ![p.coinsBefore,p.coinsAfter].every(Number.isFinite)||p.coinsAfter-p.coinsBefore!==reward.coins)return null;
  if(reward.xp>0&&(![p.xpBefore,p.xpAfter].every(Number.isFinite)||p.xpAfter-p.xpBefore!==reward.xp))return null;
  return p;
}
