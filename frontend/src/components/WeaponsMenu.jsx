import React from 'react';

export const WEAPONS = [
  { id: 'tank', name: 'Tanks', cost: 10, attack: 10, defense: 10, type: 'ground', url: 'https://cdn-icons-png.flaticon.com/512/1693/1693487.png' },
  { id: 'drone', name: 'Drones', cost: 15, attack: 15, defense: 5, type: 'air', url: 'https://cdn-icons-png.flaticon.com/512/7504/7504454.png' },
  { id: 'jet', name: 'Fighter Jets', cost: 30, attack: 30, defense: 15, type: 'air', url: 'https://cdn-icons-png.flaticon.com/512/3857/3857534.png' },
  { id: 'air_defense', name: 'Air Defense', cost: 40, attack: 0, defense: 40, type: 'anti-air', url: 'https://cdn-icons-png.flaticon.com/512/13023/13023905.png' },
  { id: 'warship', name: 'Warships', cost: 50, attack: 40, defense: 20, type: 'sea', url: 'https://cdn-icons-png.flaticon.com/512/2646/2646872.png' },
  { id: 'submarine', name: 'Submarines', cost: 60, attack: 50, defense: 20, type: 'sea', url: 'https://cdn-icons-png.flaticon.com/512/335/335065.png' },
  { id: 'missile', name: 'Missiles', cost: 80, attack: 80, defense: 0, type: 'air', url: 'https://cdn-icons-png.flaticon.com/512/7068/7068272.png' }
];

const WeaponsMenu = ({ mode, selectedWeaponId, onSelect, playerResources }) => {
  const availableWeapons = WEAPONS.filter(w => {
    if (mode === 'attack') return w.attack > 0;
    if (mode === 'defend') return w.defense > 0;
    return w.defense > 0; // 'claim'
  });

  return (
    <div className="bg-neutral-900/50 rounded-lg p-3 space-y-2 mt-2 flex-1 overflow-y-auto flex flex-col">
      <div className="text-xs text-neutral-400 font-bold uppercase mb-2 shrink-0">
        Select Arsenal ({mode})
      </div>
      <div className="space-y-2 flex-1">
        {availableWeapons.map(weapon => {
          const canAfford = playerResources >= weapon.cost;
          const isSelected = selectedWeaponId === weapon.id;
          
          return (
            <button
              key={weapon.id}
              disabled={!canAfford}
              onClick={() => onSelect(weapon.id)}
              className={`w-full text-left p-2 rounded flex items-center transition-all ${
                isSelected ? 'bg-blue-600/50 border border-blue-500 scale-[1.02]' : 'bg-neutral-800 hover:bg-neutral-700'
              } ${!canAfford ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <img src={weapon.url} alt={weapon.name} className="w-10 h-10 object-contain mr-3 drop-shadow-md" />
              <div className="flex-1">
                <div className="text-sm font-bold text-white leading-tight">{weapon.name}</div>
                <div className="text-[11px] text-neutral-400 flex space-x-2 mt-0.5">
                  {weapon.attack > 0 && <span className="text-red-400">Atk: {weapon.attack}</span>}
                  {weapon.defense > 0 && <span className="text-blue-400">Def: {weapon.defense}</span>}
                </div>
              </div>
              <div className="text-sm font-mono font-black text-yellow-400">
                -{weapon.cost}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default WeaponsMenu;
