import React, { useState } from 'react';
import { Crosshair, Shield, MapPin, Zap } from 'lucide-react';
import WeaponsMenu, { WEAPONS } from './WeaponsMenu';

const Sidebar = ({ territoryData, territoryId, territoryName, lat, lng, myPlayer, players, onClaim, onAttack, onDefend, onClose }) => {
  const owner = territoryData?.owner ? players[territoryData.owner] : null;
  const isMine = owner && myPlayer && owner.id === myPlayer.id;
  const isUnowned = !owner;

  const mode = isUnowned ? 'claim' : (isMine ? 'defend' : 'attack');
  const [selectedWeaponId, setSelectedWeaponId] = useState(isUnowned ? 'tank' : (isMine ? 'air_defense' : 'jet'));

  const handleAction = () => {
    const payload = { territoryId, weaponId: selectedWeaponId, targetLat: lat, targetLng: lng };
    if (isUnowned) onClaim(payload);
    else if (isMine) onDefend(payload);
    else onAttack(payload);
  };

  const selectedWeapon = WEAPONS.find(w => w.id === selectedWeaponId);
  const cost = selectedWeapon?.cost || 0;
  const canAfford = myPlayer && myPlayer.resources >= cost;

  return (
    <div className="w-80 h-full bg-neutral-800/90 backdrop-blur-md border-l border-neutral-700 p-6 flex flex-col shadow-2xl absolute right-0 top-0 z-10 transition-transform">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-white mb-1 flex items-center">
            <MapPin className="mr-2 h-5 w-5 text-neutral-400" />
            {territoryName}
          </h2>
          <p className="text-sm text-neutral-400 uppercase tracking-widest">{territoryId}</p>
        </div>
        <button onClick={onClose} className="text-neutral-500 hover:text-white transition-colors">
          ✕
        </button>
      </div>

      <div className="bg-neutral-900 rounded-xl p-4 mb-3 border border-neutral-800">
        <div className="text-sm text-neutral-400 mb-1">Status</div>
        <div className="flex items-center">
          <div 
            className="w-3 h-3 rounded-full mr-2 shadow-[0_0_10px_rgba(0,0,0,0.5)]" 
            style={{ backgroundColor: owner ? owner.color : '#ccc' }}
          ></div>
          <span className="font-semibold text-white">
            {isUnowned ? 'Unclaimed' : isMine ? 'Your Territory' : 'Enemy Controlled'}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between p-3 bg-neutral-900/50 rounded-lg mb-2">
        <div className="flex items-center text-neutral-300">
          <Shield className="w-4 h-4 mr-2 text-blue-400" /> Defense Power
        </div>
        <span className="font-mono font-bold">{territoryData?.defensePower || 0}</span>
      </div>

      <WeaponsMenu 
        mode={mode} 
        selectedWeaponId={selectedWeaponId} 
        onSelect={setSelectedWeaponId} 
        playerResources={myPlayer?.resources || 0} 
      />

      <div className="mt-auto pt-4">
        {mode === 'claim' && (
          <button 
            onClick={handleAction} disabled={!canAfford}
            className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold rounded-xl transition-all flex items-center justify-center group"
          >
            <Zap className="mr-2 w-5 h-5 group-hover:animate-pulse" /> Deploy to Claim
          </button>
        )}

        {mode === 'attack' && (
          <button 
            onClick={handleAction} disabled={!canAfford}
            className="w-full py-3 px-4 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold rounded-xl transition-all shadow-[0_0_15px_rgba(220,38,38,0.4)] flex items-center justify-center group"
          >
            <Crosshair className="mr-2 w-5 h-5 group-hover:scale-110 transition-transform" /> Launch Attack
          </button>
        )}

        {mode === 'defend' && (
          <button 
            onClick={handleAction} disabled={!canAfford}
            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold rounded-xl transition-all shadow-[0_0_15px_rgba(37,99,235,0.4)] flex items-center justify-center group"
          >
            <Shield className="mr-2 w-5 h-5 group-hover:scale-110 transition-transform" /> Fortify Region
          </button>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
