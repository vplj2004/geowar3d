import React from 'react';
import { Zap, Users, Globe2 } from 'lucide-react';

const TopBar = ({ players, myPlayer }) => {
  const activePlayersCount = Object.keys(players).length;

  return (
    <div className="h-16 bg-neutral-900/80 backdrop-blur-md border-b border-neutral-800 flex items-center justify-between px-6 z-20 sticky top-0">
      <div className="flex items-center">
        <Globe2 className="w-6 h-6 text-blue-500 mr-2" />
        <h1 className="text-xl font-black tracking-tighter bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
          GeoWar3D
        </h1>
      </div>

      <div className="flex items-center space-x-6">
        <div className="flex items-center bg-neutral-800 px-4 py-2 rounded-full border border-neutral-700">
          <Users className="w-4 h-4 text-neutral-400 mr-2" />
          <span className="font-mono text-sm font-semibold text-white">{activePlayersCount} Online</span>
        </div>

        {myPlayer && (
          <div className="flex items-center bg-neutral-800 px-4 py-2 rounded-full border border-neutral-700 shadow-[0_0_10px_rgba(0,0,0,0.3)]">
            <div 
              className="w-3 h-3 rounded-full mr-3 shadow-inner"
              style={{ backgroundColor: myPlayer.color }}
            ></div>
            <Zap className="w-4 h-4 text-yellow-400 mr-2" />
            <span className="font-mono text-sm font-bold text-yellow-400">
              {myPlayer.resources} Res
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TopBar;
