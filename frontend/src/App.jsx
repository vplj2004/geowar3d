import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import GlobeView from './components/GlobeView';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
const socket = io(BACKEND_URL);

function App() {
  const [gameState, setGameState] = useState({ players: {}, territories: {} });
  const [myPlayerId, setMyPlayerId] = useState(null);
  const [selectedTerritory, setSelectedTerritory] = useState(null);
  
  const [arcs, setArcs] = useState([]);
  const [rings, setRings] = useState([]);
  const [htmlElements, setHtmlElements] = useState([]);

  useEffect(() => {
    socket.on('connect', () => {
      setMyPlayerId(socket.id);
    });

    socket.on('game_state', (state) => {
      setGameState(state);
    });

    socket.on('player_joined', (player) => {
      setGameState(prev => ({
        ...prev,
        players: { ...prev.players, [player.id]: player }
      }));
    });

    socket.on('player_left', (playerId) => {
      setGameState(prev => {
        const newPlayers = { ...prev.players };
        delete newPlayers[playerId];
        return { ...prev, players: newPlayers };
      });
    });

    socket.on('territory_claimed', ({ territoryId, owner }) => {
      setGameState(prev => ({
        ...prev,
        territories: {
          ...prev.territories,
          [territoryId]: {
            ...(prev.territories[territoryId] || { defensePower: 10 }),
            owner
          }
        }
      }));
    });

    socket.on('territories_update', (territories) => {
      setGameState(prev => ({ ...prev, territories }));
    });

    socket.on('stats_update', (players) => {
      setGameState(prev => ({ ...prev, players }));
    });

    socket.on('action_animation', ({ type, weaponId, sourceLat, sourceLng, targetLat, targetLng, attackerId }) => {
      const arcId = Date.now() + Math.random();
      const sLat = sourceLat || targetLat + 20;
      const sLng = sourceLng || targetLng + 20;

      // Add HTML Element logic
      const htmlId = Date.now() + Math.random() + 1;
      setHtmlElements(prev => [...prev, {
        id: htmlId,
        lat: targetLat,
        lng: targetLng,
        weaponId: weaponId
      }]);

      setArcs(prev => [...prev, {
        id: arcId,
        startLat: sLat,
        startLng: sLng,
        endLat: targetLat,
        endLng: targetLng,
        color: ['rgba(255, 0, 0, 0.8)', 'transparent']
      }]);

      setTimeout(() => {
        setArcs(prev => prev.filter(a => a.id !== arcId));
        const ringId = Date.now() + Math.random();
        setRings(prev => [...prev, { 
          id: ringId, lat: targetLat, lng: targetLng, 
          color: 'red', maxR: weaponId === 'missile' ? 8 : 4
        }]);
        
        setTimeout(() => {
          setHtmlElements(prev => prev.filter(h => h.id !== htmlId));
          setRings(prev => prev.filter(r => r.id !== ringId));
        }, 2000);
      }, 1000); 
    });

    socket.on('defense_deployed', ({ territoryId, weaponId }) => {
       // Optional: Add a blue ring for defense
    });

    return () => {
      socket.off('connect');
      socket.off('game_state');
      socket.off('player_joined');
      socket.off('player_left');
      socket.off('territory_claimed');
      socket.off('territories_update');
      socket.off('stats_update');
      socket.off('action_animation');
      socket.off('defense_deployed');
    };
  }, []);

  const handleClaim = (payload) => {
    socket.emit('claim_territory', payload);
  };

  const handleAttack = (payload) => {
    socket.emit('attack_territory', payload);
  };

  const handleDefend = (payload) => {
    socket.emit('defend_territory', payload);
  }

  const myPlayer = gameState.players[myPlayerId] || null;

  return (
    <div className="w-full h-screen bg-neutral-900 text-white flex flex-col overflow-hidden font-sans">
      <TopBar 
        players={gameState.players} 
        myPlayer={myPlayer} 
      />
      
      <div className="flex-1 flex flex-row relative">
        <div className="flex-1 relative">
          <GlobeView 
            territories={gameState.territories}
            players={gameState.players}
            onSelectTerritory={setSelectedTerritory}
            selectedTerritoryId={selectedTerritory?.id}
            arcs={arcs}
            rings={rings}
            htmlElements={htmlElements}
          />
        </div>
        
        {selectedTerritory && (
          <Sidebar 
            territoryData={gameState.territories[selectedTerritory.id]}
            territoryId={selectedTerritory.id}
            territoryName={selectedTerritory.name}
            lat={selectedTerritory.lat}
            lng={selectedTerritory.lng}
            myPlayer={myPlayer}
            players={gameState.players}
            onClaim={handleClaim}
            onAttack={handleAttack}
            onDefend={handleDefend}
            onClose={() => setSelectedTerritory(null)}
          />
        )}
      </div>
    </div>
  );
}

export default App;
