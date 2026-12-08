import React from 'react';
import { GameItem, Language } from '../types/jaya9';
import { AviatorGameView } from './games/AviatorGameView';
import { BetswizExchangeView } from './games/BetswizExchangeView';
import { CrazyTimeGameView } from './games/CrazyTimeGameView';
import { DragonFishingGameView } from './games/DragonFishingGameView';
import { FunkyTimeGameView } from './games/FunkyTimeGameView';
import { LightningSlotView } from './games/LightningSlotView';
import { LiveBaccaratCardView } from './games/LiveBaccaratCardView';
import { MegaWheelGameView } from './games/MegaWheelGameView';
import { MinesArcadeGameView } from './games/MinesArcadeGameView';
import { MoneyComingGameView } from './games/MoneyComingGameView';
import { PlinkoKenoGameView } from './games/PlinkoKenoGameView';
import { SuperAceGameView } from './games/SuperAceGameView';

interface GamePlayModalProps {
  game: GameItem | null;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onOpenDeposit: () => void;
  onClose: () => void;
}

export const GamePlayModal: React.FC<GamePlayModalProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onOpenDeposit,
  onClose,
}) => {
  if (!game) return null;

  const renderGameView = () => {
    if (game.mode === 'mines') {
      return (
        <MinesArcadeGameView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onOpenDeposit={onOpenDeposit}
          onClose={onClose}
        />
      );
    }

    if (game.mode === 'plinko') {
      return (
        <PlinkoKenoGameView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onOpenDeposit={onOpenDeposit}
          onClose={onClose}
        />
      );
    }

    if (game.id === 'aviator-studio' || game.mode === 'crash') {
      return (
        <AviatorGameView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onClose={onClose}
        />
      );
    }

    if (game.id === 'money-coming') {
      return (
        <MoneyComingGameView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onClose={onClose}
        />
      );
    }

    if (game.id === 'super-ace') {
      return (
        <SuperAceGameView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onClose={onClose}
        />
      );
    }

    if (game.id === 'crazy-time') {
      return (
        <CrazyTimeGameView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onClose={onClose}
        />
      );
    }

    if (
      game.id === 'mega-wheel' ||
      game.id === 'lightning-roulette' ||
      game.id === 'dream-catcher'
    ) {
      return (
        <MegaWheelGameView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onClose={onClose}
        />
      );
    }

    if (game.id === 'funky-time') {
      return (
        <FunkyTimeGameView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onClose={onClose}
        />
      );
    }

    if (game.id === 'betswiz-cricket' || game.mode === 'cricket') {
      return (
        <BetswizExchangeView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onClose={onClose}
        />
      );
    }

    if (game.categories.includes('fishing')) {
      return (
        <DragonFishingGameView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onOpenDeposit={onOpenDeposit}
          onClose={onClose}
        />
      );
    }

    if (game.mode === 'table' || game.id === 'sexy-baccarat') {
      return (
        <LiveBaccaratCardView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onOpenDeposit={onOpenDeposit}
          onClose={onClose}
        />
      );
    }

    // Illuminated Lightning Cluster Slot (Gates of Olympus, Sugar Rush, Boxing King, Fortune Gems, PG Soft, Hacksaw, FA CHAI)
    return (
      <LightningSlotView
        game={game}
        language={language}
        balance={balance}
        onUpdateBalance={onUpdateBalance}
        onOpenDeposit={onOpenDeposit}
        onClose={onClose}
      />
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-xs">
      {renderGameView()}
    </div>
  );
};
