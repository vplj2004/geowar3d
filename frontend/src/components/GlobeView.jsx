import React, { useState, useEffect, useMemo, useRef } from 'react';
import Globe from 'react-globe.gl';
import { WEAPONS } from './WeaponsMenu';

const GlobeView = ({ territories, players, onSelectTerritory, selectedTerritoryId, arcs = [], rings = [], htmlElements = [] }) => {
  const globeRef = useRef();
  const [countries, setCountries] = useState({ features: [] });

  useEffect(() => {
    fetch('https://raw.githubusercontent.com/vasturiano/globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson')
      .then(res => res.json())
      .then(setCountries);
  }, []);

  const getPolygonColor = useMemo(() => {
    return (feat) => {
      const territoryId = feat.properties.ISO_A3;
      const tData = territories[territoryId];
      if (tData && tData.owner && players[tData.owner]) {
        return players[tData.owner].color;
      }
      return 'rgba(255, 255, 255, 0.2)'; 
    };
  }, [territories, players]);

  const handlePolygonClick = (polygon, event, { lat, lng, altitude }) => {
    const territoryId = polygon.properties.ISO_A3;
    const name = polygon.properties.ADMIN;
    
    if (globeRef.current) {
        globeRef.current.pointOfView({ lat, lng, altitude: 1.5 }, 1000);
    }
    
    onSelectTerritory({ id: territoryId, name, lat, lng });
  };

  return (
    <Globe
      ref={globeRef}
      globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
      backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
      polygonsData={countries.features}
      polygonAltitude={feat => feat.properties.ISO_A3 === selectedTerritoryId ? 0.06 : 0.01}
      polygonCapColor={getPolygonColor}
      polygonSideColor={() => 'rgba(0, 0, 0, 0.5)'}
      polygonStrokeColor={() => '#111'}
      onPolygonClick={handlePolygonClick}
      polygonLabel={({ properties: d }) => `
        <div class="bg-black text-white p-2 rounded text-sm font-bold shadow-lg border border-gray-700">
          ${d.ADMIN} (${d.ISO_A3})
        </div>
      `}
      arcsData={arcs}
      arcColor="color"
      arcDashLength={0.4}
      arcDashGap={0.2}
      arcDashAnimateTime={1000}
      arcAltitudeAutoScale={0.5}
      ringsData={rings}
      ringColor={d => t => `rgba(255,0,0,${1-t})`}
      ringMaxRadius="maxR"
      ringPropagationSpeed={3}
      ringRepeatPeriod={0}
      htmlElementsData={htmlElements}
      htmlElement={d => {
        const el = document.createElement('div');
        const weaponUrl = WEAPONS.find(w => w.id === d.weaponId)?.url;
        el.innerHTML = `<img src="${weaponUrl}" style="width: 80px; height: 80px; object-fit: contain; filter: drop-shadow(0 0 15px rgba(255,0,0,0.8));" />`;
        
        // Map weaponId to CSS animation class
        let animClass = 'anim-missile';
        if(d.weaponId === 'jet') animClass = 'anim-jet';
        else if(d.weaponId === 'drone') animClass = 'anim-drone';
        else if(d.weaponId === 'tank' || d.weaponId === 'air_defense') animClass = 'anim-tank';
        else if(d.weaponId === 'warship' || d.weaponId === 'submarine') animClass = 'anim-boat';
        
        el.className = animClass;
        el.style.pointerEvents = 'none'; // so it doesn't block clicks on the globe underneath
        return el;
      }}
    />
  );
};

export default GlobeView;
