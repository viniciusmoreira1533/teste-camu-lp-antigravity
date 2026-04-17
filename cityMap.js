export class InteractiveCityMap {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.width = 0;
    this.height = 0;
    
    // Core settings
    this.bgColor = '#041413'; 
    this.carColor = '#3d963c'; 
    this.passengerColor = '#f5b041'; // Dourado VIP
    
    // State arrays (each element is { pos: number, isAvenue: boolean })
    this.streetsX = [];
    this.streetsY = [];
    
    this.passengers = [];
    this.npcCars = [];
    
    // Interaction states
    this.clickMarker = null;
    this.isMobile = false;

    // Main Car state
    this.car = {
      x: 0, y: 0,
      targetX: 0, targetY: 0,
      speed: 6,
      history: [],
      movingAxis: 'x',
      angle: 0,
      isManual: false // if true, ignores passengers
    };

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
    
    const heroSection = document.querySelector('.hero');
    if(heroSection) {
      heroSection.addEventListener('click', (e) => this.handleClick(e));
    } else {
      this.canvas.addEventListener('click', (e) => this.handleClick(e));
    }

    // Start car
    const center = this.getNearestIntersection(this.width / 2, this.height / 2);
    this.car.x = center.x; this.car.y = center.y;
    this.car.targetX = center.x; this.car.targetY = center.y;

    this.lastActionTime = Date.now();
    
    // Spawn initial entities
    this.spawnNPCs();
    for(let i=0; i<3; i++) this.spawnPassenger();

    this.animate();
  }

  resize() {
    const parent = this.canvas.parentElement;
    this.width = this.canvas.width = parent.clientWidth;
    this.height = this.canvas.height = parent.clientHeight;
    
    this.isMobile = this.width < 768;
    this.generateCityGrid();
  }

  generateCityGrid() {
    this.streetsX = [];
    this.streetsY = [];
    
    const centerX = this.width / 2;
    const centerY = this.height / 2;

    // Mobile specific sizing
    const minBlock = this.isMobile ? 40 : 80;
    const maxBlock = this.isMobile ? 90 : 150;
    this.streetWidth = this.isMobile ? 8 : 14;

    // X Streets
    this.streetsX.push({ pos: centerX, isAvenue: true }); // Centro é avenida
    let x = centerX;
    let avCounter = 0;
    while (x < this.width + 300) { 
      x += Math.random() * (maxBlock-minBlock) + minBlock; 
      avCounter++;
      this.streetsX.push({ pos: x, isAvenue: avCounter % 3 === 0 }); 
    }
    x = centerX;
    avCounter = 0;
    while (x > -300) { 
      x -= Math.random() * (maxBlock-minBlock) + minBlock; 
      avCounter++;
      this.streetsX.push({ pos: x, isAvenue: avCounter % 3 === 0 }); 
    }

    // Y Streets
    this.streetsY.push({ pos: centerY, isAvenue: true }); // Centro é avenida
    let y = centerY;
    avCounter = 0;
    while (y < this.height + 300) { 
      y += Math.random() * (maxBlock-minBlock) + minBlock; 
      avCounter++;
      this.streetsY.push({ pos: y, isAvenue: avCounter % 3 === 0 }); 
    }
    y = centerY;
    avCounter = 0;
    while (y > -300) { 
      y -= Math.random() * (maxBlock-minBlock) + minBlock; 
      avCounter++;
      this.streetsY.push({ pos: y, isAvenue: avCounter % 3 === 0 }); 
    }

    this.streetsX.sort((a, b) => a.pos - b.pos);
    this.streetsY.sort((a, b) => a.pos - b.pos);
  }

  getNearestIntersection(x, y) {
    let nearestX = this.streetsX[0].pos;
    let minDistX = Math.abs(x - nearestX);
    for (let sx of this.streetsX) {
      if (Math.abs(x - sx.pos) < minDistX) { minDistX = Math.abs(x - sx.pos); nearestX = sx.pos; }
    }

    let nearestY = this.streetsY[0].pos;
    let minDistY = Math.abs(y - nearestY);
    for (let sy of this.streetsY) {
      if (Math.abs(y - sy.pos) < minDistY) { minDistY = Math.abs(y - sy.pos); nearestY = sy.pos; }
    }

    return { x: nearestX, y: nearestY };
  }

  // ==================== ENTITIES LOGIC ====================

  spawnPassenger() {
    if (this.passengers.length >= 3) return;
    const sx = this.streetsX[Math.floor(Math.random() * this.streetsX.length)].pos;
    const sy = this.streetsY[Math.floor(Math.random() * this.streetsY.length)].pos;
    
    const distToCar = Math.abs(sx - this.car.x) + Math.abs(sy - this.car.y);
    if (distToCar > 150) {
      this.passengers.push({ x: sx, y: sy, scale: 0, active: true });
    }
  }

  spawnNPCs() {
    this.npcCars = [];
    for(let i = 0; i < 3; i++) {
      const sx = this.streetsX[Math.floor(Math.random() * this.streetsX.length)].pos;
      const sy = this.streetsY[Math.floor(Math.random() * this.streetsY.length)].pos;
      this.npcCars.push({
        x: sx, y: sy, targetX: sx, targetY: sy,
        speed: (Math.random() * 2) + 2, // Slower than main car
        history: [],
        movingAxis: Math.random() > 0.5 ? 'x' : 'y',
        angle: 0
      });
    }
  }

  handleClick(e) {
    const rect = this.canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const target = this.getNearestIntersection(clickX, clickY);
    this.car.targetX = target.x;
    this.car.targetY = target.y;
    this.car.isManual = true; // Override passenger hunting
    
    const distX = Math.abs(target.x - this.car.x);
    const distY = Math.abs(target.y - this.car.y);
    this.car.movingAxis = distX > distY ? 'x' : 'y';
    
    // Set Marker
    this.clickMarker = {
      x: target.x, y: target.y,
      clickX: clickX, clickY: clickY,
      age: 0,
      active: true,
      rippleRadius: 0
    };
    
    this.lastActionTime = Date.now();
  }

  autoPatrol() {
    // Determine if car is idle
    if (this.car.x === this.car.targetX && this.car.y === this.car.targetY) {
      
      // If manual marker was reached, remove it and wait
      if (this.car.isManual) {
        if(this.clickMarker) this.clickMarker.active = false;
        if (Date.now() - this.lastActionTime > 2000) {
          this.car.isManual = false; // Resume auto
        } else {
          return; // Wait at destination
        }
      }

      // Check for pickup
      for (let i = 0; i < this.passengers.length; i++) {
        const p = this.passengers[i];
        if (this.car.x === p.x && this.car.y === p.y) {
          // Pickup passenger
          this.passengers.splice(i, 1);
          setTimeout(() => this.spawnPassenger(), 2000);
          this.lastActionTime = Date.now();
          return; // Pause briefly after pickup
        }
      }

      // Idle pause
      if (Date.now() - this.lastActionTime < 500) return;

      // Find closest passenger to hunt
      if (this.passengers.length > 0) {
        let closest = this.passengers[0];
        let minDist = Infinity;
        for (let p of this.passengers) {
          let dist = Math.abs(this.car.x - p.x) + Math.abs(this.car.y - p.y);
          if (dist < minDist) { minDist = dist; closest = p; }
        }
        this.car.targetX = closest.x;
        this.car.targetY = closest.y;
      } else {
        // Random patrol if no passengers
        this.car.targetX = this.streetsX[Math.floor(Math.random() * this.streetsX.length)].pos;
        this.car.targetY = this.streetsY[Math.floor(Math.random() * this.streetsY.length)].pos;
      }
      this.car.movingAxis = Math.random() > 0.5 ? 'x' : 'y';
      this.lastActionTime = Date.now();
    }
  }

  moveVehicle(v, isMainCar) {
    if (v.x !== v.targetX || v.y !== v.targetY) {
      if (v.movingAxis === 'x') {
        if (v.x < v.targetX) { v.x += Math.min(v.speed, v.targetX - v.x); v.angle = 0; }
        else if (v.x > v.targetX) { v.x -= Math.min(v.speed, v.x - v.targetX); v.angle = Math.PI; }
        else { v.movingAxis = 'y'; }
      } else {
        if (v.y < v.targetY) { v.y += Math.min(v.speed, v.targetY - v.y); v.angle = Math.PI / 2; }
        else if (v.y > v.targetY) { v.y -= Math.min(v.speed, v.y - v.targetY); v.angle = -Math.PI / 2; }
        else { v.movingAxis = 'x'; }
      }
    }

    v.history.push({ x: v.x, y: v.y, alpha: 1 });
    const maxHistory = isMainCar ? 70 : 15; // NPCs have shorter trails
    if (v.history.length > maxHistory) v.history.shift();
  }

  updateEntities() {
    this.autoPatrol();
    this.moveVehicle(this.car, true);

    // Update NPCs
    for (let npc of this.npcCars) {
      if (npc.x === npc.targetX && npc.y === npc.targetY) {
        npc.targetX = this.streetsX[Math.floor(Math.random() * this.streetsX.length)].pos;
        npc.targetY = this.streetsY[Math.floor(Math.random() * this.streetsY.length)].pos;
        npc.movingAxis = Math.random() > 0.5 ? 'x' : 'y';
      }
      this.moveVehicle(npc, false);
    }

    // Spawning missing passengers
    if(this.passengers.length < 3 && Math.random() < 0.01) {
      this.spawnPassenger();
    }
  }

  // ==================== DRAWING ====================

  drawMap() {
    this.ctx.lineCap = 'butt';
    this.ctx.strokeStyle = 'rgba(2, 10, 8, 0.8)'; // Asphalt

    // 1. Draw base dark streets (asphalt)
    for (let sx of this.streetsX) {
      this.ctx.lineWidth = sx.isAvenue ? this.streetWidth * 1.8 : this.streetWidth;
      this.ctx.beginPath(); this.ctx.moveTo(sx.pos, 0); this.ctx.lineTo(sx.pos, this.height); this.ctx.stroke();
    }
    for (let sy of this.streetsY) {
      this.ctx.lineWidth = sy.isAvenue ? this.streetWidth * 1.8 : this.streetWidth;
      this.ctx.beginPath(); this.ctx.moveTo(0, sy.pos); this.ctx.lineTo(this.width, sy.pos); this.ctx.stroke();
    }

    // 2. Draw neon center lines
    this.ctx.shadowBlur = 8;
    this.ctx.shadowColor = 'rgba(61, 150, 60, 0.5)';
    
    for (let sx of this.streetsX) {
      this.ctx.lineWidth = sx.isAvenue ? 2 : 1;
      this.ctx.strokeStyle = sx.isAvenue ? 'rgba(61, 150, 60, 0.4)' : 'rgba(61, 150, 60, 0.15)';
      this.ctx.beginPath(); this.ctx.moveTo(sx.pos, 0); this.ctx.lineTo(sx.pos, this.height); this.ctx.stroke();
    }
    for (let sy of this.streetsY) {
      this.ctx.lineWidth = sy.isAvenue ? 2 : 1;
      this.ctx.strokeStyle = sy.isAvenue ? 'rgba(61, 150, 60, 0.4)' : 'rgba(61, 150, 60, 0.15)';
      this.ctx.beginPath(); this.ctx.moveTo(0, sy.pos); this.ctx.lineTo(this.width, sy.pos); this.ctx.stroke();
    }
    
    this.ctx.shadowBlur = 0;
  }

  drawPassengers() {
    for (let p of this.passengers) {
      if (p.scale < 1) p.scale += 0.05; // Pop-in animation

      this.ctx.save();
      this.ctx.translate(p.x, p.y);
      this.ctx.scale(p.scale, p.scale);

      // Glow
      this.ctx.beginPath();
      this.ctx.arc(0, 0, 10, 0, Math.PI * 2);
      this.ctx.fillStyle = 'rgba(245, 176, 65, 0.2)';
      this.ctx.shadowBlur = 10;
      this.ctx.shadowColor = this.passengerColor;
      this.ctx.fill();

      // Person Icon
      this.ctx.shadowBlur = 0;
      this.ctx.fillStyle = this.passengerColor;
      // Head
      this.ctx.beginPath();
      this.ctx.arc(0, -3, 2.5, 0, Math.PI * 2);
      this.ctx.fill();
      // Body
      this.ctx.beginPath();
      this.ctx.roundRect(-4, 0, 8, 4, 2);
      this.ctx.fill();

      this.ctx.restore();
    }
  }

  drawMarker() {
    if (!this.clickMarker) return;
    let m = this.clickMarker;
    m.age++;

    // Ripple effect at actual click position
    if (m.rippleRadius < 50) {
      m.rippleRadius += 2;
      const opacity = 1 - (m.rippleRadius / 50);
      this.ctx.beginPath();
      this.ctx.arc(m.clickX, m.clickY, m.rippleRadius, 0, Math.PI*2);
      this.ctx.strokeStyle = `rgba(61, 150, 60, ${opacity})`;
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
    }

    if (!m.active) return; // Car reached destination

    // Draw Destination Pin at nearest intersection
    this.ctx.save();
    this.ctx.translate(m.x, m.y);
    // Pin bounce animation
    const yOffset = Math.sin(m.age * 0.1) * 3;
    
    // Pin head
    this.ctx.beginPath();
    this.ctx.arc(0, -15 + yOffset, 6, 0, Math.PI*2);
    this.ctx.fillStyle = this.carColor;
    this.ctx.fill();
    // Pin point
    this.ctx.beginPath();
    this.ctx.moveTo(-6, -15 + yOffset);
    this.ctx.lineTo(6, -15 + yOffset);
    this.ctx.lineTo(0, -2 + yOffset);
    this.ctx.fill();
    // Inner dot
    this.ctx.beginPath();
    this.ctx.arc(0, -15 + yOffset, 2, 0, Math.PI*2);
    this.ctx.fillStyle = '#041413';
    this.ctx.fill();
    this.ctx.restore();

    // Floating text "CAMU a caminho"
    if (m.age < 100) {
      const textOpacity = 1 - (m.age / 100);
      const floatY = m.age * 0.5;
      
      this.ctx.font = '600 14px "Outfit", sans-serif';
      this.ctx.fillStyle = `rgba(61, 150, 60, ${textOpacity})`;
      this.ctx.textAlign = 'center';
      
      // Shadow for readability
      this.ctx.shadowColor = '#000';
      this.ctx.shadowBlur = 4;
      this.ctx.fillText("CAMU a caminho", m.x, m.y - 30 - floatY);
      this.ctx.shadowBlur = 0;
    }
  }

  drawVehicle(v, isMainCar) {
    const scale = this.isMobile ? 0.6 : 1;
    const color = isMainCar ? this.carColor : '#ffffff';
    const alphaDecay = isMainCar ? 0.018 : 0.1;

    // Draw Trail
    if (v.history.length > 1) {
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';
      for (let i = 0; i < v.history.length - 1; i++) {
        const p1 = v.history[i]; const p2 = v.history[i + 1];
        p1.alpha -= alphaDecay; 
        if (p1.alpha < 0) p1.alpha = 0;

        this.ctx.beginPath();
        this.ctx.moveTo(p1.x, p1.y); this.ctx.lineTo(p2.x, p2.y);
        
        if (isMainCar) {
          this.ctx.strokeStyle = `rgba(61, 150, 60, ${p1.alpha})`;
          this.ctx.lineWidth = (2 + (p1.alpha * 3)) * scale;
          this.ctx.shadowBlur = 10 * p1.alpha;
          this.ctx.shadowColor = color;
        } else {
          this.ctx.strokeStyle = `rgba(255, 255, 255, ${p1.alpha * 0.3})`;
          this.ctx.lineWidth = 2 * scale;
        }
        this.ctx.stroke();
      }
      this.ctx.shadowBlur = 0;
    }

    // Draw Car Body
    this.ctx.save();
    this.ctx.translate(v.x, v.y);
    this.ctx.rotate(v.angle);
    this.ctx.scale(scale, scale);

    if (isMainCar) {
      this.ctx.beginPath();
      this.ctx.arc(0, 0, 15, 0, Math.PI * 2);
      this.ctx.fillStyle = 'rgba(61, 150, 60, 0.2)';
      this.ctx.shadowBlur = 20;
      this.ctx.shadowColor = color;
      this.ctx.fill();
      this.ctx.shadowBlur = 0;
    } else {
      // Small scale for NPCs
      this.ctx.scale(0.8, 0.8);
    }

    // Chassis
    this.ctx.fillStyle = isMainCar ? '#ffffff' : '#dddddd'; 
    this.ctx.fillRect(-10, -6, 20, 12); 
    // Windshield
    this.ctx.fillStyle = '#041413';
    this.ctx.fillRect(2, -5, 4, 10);
    // Rear window
    this.ctx.fillRect(-8, -4, 2, 8);
    // Headlights
    this.ctx.fillStyle = '#fff';
    this.ctx.shadowBlur = isMainCar ? 10 : 0;
    this.ctx.shadowColor = '#fff';
    this.ctx.beginPath();
    this.ctx.arc(10, -4, 2, 0, Math.PI*2);
    this.ctx.arc(10, 4, 2, 0, Math.PI*2);
    this.ctx.fill();

    this.ctx.restore();
  }

  animate() {
    this.ctx.fillStyle = this.bgColor;
    this.ctx.fillRect(0, 0, this.width, this.height);

    this.drawMap();
    this.updateEntities();
    
    // Draw in correct z-order
    for(let npc of this.npcCars) this.drawVehicle(npc, false);
    this.drawPassengers();
    this.drawVehicle(this.car, true);
    this.drawMarker();

    requestAnimationFrame(() => this.animate());
  }
}
