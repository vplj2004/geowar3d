class GameLogic {
  constructor(io) {
    this.io = io;
    this.players = {}; // socket_id -> { id, color, resources }
    this.territories = {}; // geoId -> { owner, defensePower }
    this.colors = ['#FF5733', '#33FF57', '#3357FF', '#FF33F5', '#33FFF5', '#F5FF33', '#FFA500', '#800080'];

    this.weapons = {
      tank: { name: 'Tanks', cost: 10, attack: 10, defense: 10 },
      drone: { name: 'Drones', cost: 15, attack: 15, defense: 5 },
      jet: { name: 'Fighter Jets', cost: 30, attack: 30, defense: 15 },
      air_defense: { name: 'Air Defense', cost: 40, attack: 0, defense: 40 },
      warship: { name: 'Warships', cost: 50, attack: 40, defense: 20 },
      submarine: { name: 'Submarines', cost: 60, attack: 50, defense: 20 },
      missile: { name: 'Missiles', cost: 80, attack: 80, defense: 0 }
    };

    // Start tick loop for generating resources: every 2 seconds
    setInterval(() => this.tick(), 2000);
  }

  handleConnection(socket) {
    const color = this.colors[Object.keys(this.players).length % this.colors.length];
    this.players[socket.id] = { id: socket.id, color, resources: 80 }; // slightly higher start
    
    socket.emit('game_state', { players: this.players, territories: this.territories });
    this.io.emit('player_joined', this.players[socket.id]);
  }

  handleDisconnect(socket) {
    delete this.players[socket.id];
    for (let tId in this.territories) {
      if (this.territories[tId].owner === socket.id) {
        this.territories[tId].owner = null;
      }
    }
    this.io.emit('player_left', socket.id);
    this.io.emit('territories_update', this.territories);
  }

  tick() {
    let stateChanged = false;
    const incomes = {};
    for (let p in this.players) incomes[p] = 5;

    for (let tId in this.territories) {
      const owner = this.territories[tId].owner;
      if (owner && this.players[owner]) {
        incomes[owner] += 2;
      }
    }

    for (let playerId in incomes) {
      if (this.players[playerId]) {
         this.players[playerId].resources += incomes[playerId];
         stateChanged = true;
      }
    }
    
    if (stateChanged) {
      this.io.emit('stats_update', this.players);
    }
  }

  claimTerritory(playerId, data) {
    const { territoryId, weaponId } = data;
    if (!this.territories[territoryId]) {
      this.territories[territoryId] = { owner: null, defensePower: 0 };
    }

    const player = this.players[playerId];
    if (!player) return;

    const weapon = this.weapons[weaponId] || this.weapons['tank'];

    if (!this.territories[territoryId].owner) {
      if (player.resources >= weapon.cost) {
        player.resources -= weapon.cost;
        this.territories[territoryId].owner = playerId;
        this.territories[territoryId].defensePower = weapon.defense;
        
        this.io.emit('territory_claimed', { territoryId, owner: playerId });
        this.io.emit('territories_update', this.territories);
        this.io.emit('stats_update', this.players);
      }
    }
  }

  defendTerritory(playerId, data) {
    const { territoryId, weaponId } = data;
    const target = this.territories[territoryId];
    if (!target || target.owner !== playerId) return;

    const player = this.players[playerId];
    const weapon = this.weapons[weaponId];
    if (!weapon || weapon.defense === 0) return;

    if (player.resources >= weapon.cost) {
      player.resources -= weapon.cost;
      target.defensePower += weapon.defense;
      
      this.io.emit('defense_deployed', { territoryId, weaponId, playerId });
      this.io.emit('territories_update', this.territories);
      this.io.emit('stats_update', this.players);
    }
  }

  attackTerritory(playerId, data) {
    const { territoryId, weaponId, sourceLat, sourceLng, targetLat, targetLng } = data;
    const target = this.territories[territoryId];
    
    if (!target || target.owner === playerId) return;

    const attacker = this.players[playerId];
    const defenderId = target.owner;
    const weapon = this.weapons[weaponId];

    // Unowned territories must be claimed first, not attacked. Actually, allow attacking if desired, 
    // but usually, they should just claim. We can force claiming.
    if (!target.owner) return; 

    if (!weapon || weapon.attack === 0) return;
    
    if (attacker.resources < weapon.cost) return;
    attacker.resources -= weapon.cost;
    
    // Broadcast animation
    this.io.emit('action_animation', {
      type: 'attack',
      weaponId,
      sourceLat, sourceLng,
      targetLat, targetLng,
      attackerId: playerId
    });
    
    const targetOwnerActive = defenderId && this.players[defenderId];
    const attackRoll = Math.random() * 50 + weapon.attack;
    const defenseRoll = Math.random() * 50 + target.defensePower + (targetOwnerActive ? 10 : 0);
    
    if (attackRoll > defenseRoll) {
      target.owner = playerId;
      target.defensePower = Math.max(10, weapon.defense); 
      this.io.emit('attack_result', { territoryId, winner: playerId, success: true });
      this.io.emit('territory_claimed', { territoryId, owner: playerId });
    } else {
      // successful defense reduces defense slightly
      target.defensePower = Math.max(0, target.defensePower - Math.floor(weapon.attack / 4));
      this.io.emit('attack_result', { territoryId, winner: defenderId, success: false });
    }

    this.io.emit('territories_update', this.territories);
    this.io.emit('stats_update', this.players);
  }
}

module.exports = { GameLogic };
