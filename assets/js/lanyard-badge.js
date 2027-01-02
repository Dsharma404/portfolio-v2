// Deepak Sharma Portfolio - Free-Board Rigid-Body + Lanyard Tether Physics Engine
// Lets the user grab any spot on the ID card and move it freely across the board:
// - Exact rigid-body impulse & rotational torque around the touched point (finger pin + COM inertia)
// - Natural gravity & secondary pendulum wobble around the held finger
// - Supple extendable strap during free-board drag, smoothly reeling into an inextensible pendulum arc on release
// - 3D Yaw/Pitch tilt with dynamic specular light sheen and wall shadow parallax

export function initLanyardBadge() {
  const root = document.getElementById('badge-root');
  const leftStrap = document.getElementById('strap-path-left');
  const rightStrap = document.getElementById('strap-path-right');
  const leftStrapShadow = document.getElementById('strap-shadow-left');
  const rightStrapShadow = document.getElementById('strap-shadow-right');
  const strapShadowGroup = document.getElementById('strap-shadow-group');
  const clasp = document.getElementById('clasp-assembly');
  const sheen = document.getElementById('badge-sheen');
  const wallShadow = document.getElementById('badge-wall-shadow');
  const stage = document.getElementById('lanyard-stage');

  if (!root || !leftStrap || !rightStrap || !clasp) return;

  function getStageWidth() {
    if (stage && stage.clientWidth > 100) return stage.clientWidth;
    return window.innerWidth;
  }
  function getStageHeight() {
    if (stage && stage.clientHeight > 100) return stage.clientHeight;
    return window.innerHeight;
  }

  let stageW = getStageWidth();
  let stageH = getStageHeight();

  // Physical Dimensions (1:1 pixel match to DOM card & hook SVG)
  const cardWidth = 290;
  const cardHeight = 446;
  const connectorOffsetY = 33.5; // Oblong slot center from top of acrylic sleeve
  const comDist = 190;           // Distance from slot pivot down to card center of mass
  const tabAttachDist = 123;     // Distance from slot pivot up to top of stitched black strap tab
  const restLength = 202;        // Resting vertical distance ceiling -> slot pivot

  // Rigid Body Inertia Constants (around COM for rectangular badge)
  // Effective radius of gyration squared: (W^2 + H^2) / 12
  const kRgSq = (cardWidth * cardWidth + cardHeight * cardHeight) / 12; // ~23,600 px^2

  // Anchors: Exact V-hang geometry matching reference strap angle
  let anchorX = stageW / 2;
  let anchorSpread = Math.min(108, Math.max(88, stageW * 0.085));
  let anchorLeftX = anchorX - anchorSpread / 2;
  let anchorRightX = anchorX + anchorSpread / 2;
  const anchorY = 0;

  // Physics Constants
  const GRAVITY = 5800;
  const AIR_DRAG = 0.985;

  // Verlet Two-Particle Rigid Body Spine:
  // P1 = Slot Pivot (slotX, slotY) | P2 = Center of Mass (comX, comY)
  let slotX = anchorX;
  let slotY = restLength;
  let prevSlotX = slotX;
  let prevSlotY = slotY;

  let comX = anchorX;
  let comY = restLength + comDist;
  let prevComX = comX;
  let prevComY = comY;

  // Dynamic tether length limit (tracks extended drag distance cleanly on release & smoothly reels in to restLength)
  let currentRopeLimit = restLength;

  // Derived Visual Angles (degrees)
  let cardAngle = 0;
  let claspAngle = 0;

  // 3D Rotational Tilt & Sheen State
  let tiltX = 0;
  let tiltY = 0;
  let velTiltX = 0;
  let velTiltY = 0;

  // Interaction State
  let isDragging = false;
  let isActive = false;
  let pendingThrow = null;
  let rafId = null;
  let lastTime = 0;

  // Local Touch Point (card-space coordinates relative to slot pivot)
  let grabLocalX = 0;
  let grabLocalY = comDist;
  let pointerX = anchorX;
  let pointerY = restLength + comDist;
  let handVx = 0;
  let handVy = 0;
  let lastPointerSampleTime = 0;

  function getStagePointer(e) {
    if (!stage) return { x: e.clientX, y: e.clientY };
    const rect = stage.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  // Natural Studio Resting Pose (top-left studio light, subtle natural asymmetric drape)
  const REST_OFFSET_X = 36;
  const REST_OFFSET_Y = 200;
  const REST_COM_OFFSET_X = 96; // Natural ~18deg tilted resting pose
  const REST_COM_OFFSET_Y = Math.sqrt(comDist * comDist - (REST_COM_OFFSET_X - REST_OFFSET_X) ** 2);

  function snapToRest() {
    slotX = anchorX + REST_OFFSET_X;
    slotY = REST_OFFSET_Y;
    prevSlotX = slotX;
    prevSlotY = slotY;

    comX = anchorX + REST_COM_OFFSET_X;
    comY = slotY + REST_COM_OFFSET_Y;
    prevComX = comX;
    prevComY = comY;

    currentRopeLimit = restLength;
    cardAngle = (-Math.atan2(comX - slotX, comY - slotY) * 180) / Math.PI;
    claspAngle = (-Math.atan2(slotX - anchorX, slotY - anchorY) * 180) / Math.PI;
    tiltX = 2.0;
    tiltY = -3.0;
    velTiltX = 0;
    velTiltY = 0;
    isActive = false;
  }

  function triggerInitialSway() {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      snapToRest();
      renderFrame(1.0);
      return;
    }
    // Gentle organic studio settle from a slightly deeper angle into the resting pose
    slotX = anchorX + REST_OFFSET_X + 12;
    slotY = REST_OFFSET_Y - 2;
    prevSlotX = slotX - 2;
    prevSlotY = slotY;
    comX = anchorX + REST_COM_OFFSET_X + 34;
    comY = slotY + REST_COM_OFFSET_Y - 6;
    prevComX = comX - 4;
    prevComY = comY;
    tiltX = 3.5;
    tiltY = -6.0;
    velTiltX = 0;
    velTiltY = 0;
    isActive = true;
    wakePhysicsLoop();
  }

  function wakePhysicsLoop() {
    if (!rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(stepPhysics);
    }
  }

  function updateDimensions() {
    stageW = getStageWidth();
    stageH = getStageHeight();
    anchorX = stageW / 2;
    anchorSpread = Math.min(108, Math.max(88, stageW * 0.085));
    anchorLeftX = anchorX - anchorSpread / 2;
    anchorRightX = anchorX + anchorSpread / 2;

    if (!isDragging && !isActive) {
      snapToRest();
      renderFrame(1.0);
    }
  }

  window.addEventListener('resize', updateDimensions);
  window.addEventListener('hashchange', () => setTimeout(updateDimensions, 60));
  if (stage && 'ResizeObserver' in window) {
    const ro = new ResizeObserver(() => updateDimensions());
    ro.observe(stage);
  }

  root.addEventListener('dragstart', (e) => e.preventDefault());

  // Keyboard alternative for pointer drag: Left/Right arrows apply swing impulse; Enter/Space resets to rest
  root.addEventListener('keydown', (e) => {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      if (reduced) {
        const tilt = e.key === 'ArrowLeft' ? -8 : 8;
        cardAngle = tilt;
        renderFrame(1.0);
        return;
      }
      isActive = true;
      const impulse = e.key === 'ArrowLeft' ? -14 : 14;
      prevComX = comX + impulse;
      velTiltY += impulse * 10;
      wakePhysicsLoop();
    } else if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
      if (e.key !== 'Escape') e.preventDefault();
      snapToRest();
      renderFrame(1.0);
    }
  });

  function handleStart(e) {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();

    isDragging = true;
    isActive = true;
    pendingThrow = null;
    root.classList.add('is-dragging');

    if (e.pointerId !== undefined && root.setPointerCapture) {
      try { root.setPointerCapture(e.pointerId); } catch (_) {}
    }

    const pt = getStagePointer(e);
    pointerX = pt.x;
    pointerY = pt.y;
    handVx = 0;
    handVy = 0;
    lastPointerSampleTime = performance.now();

    // Transform touch point into card-local frame centered at slot pivot
    const dx = pt.x - slotX;
    const dy = pt.y - slotY;
    const rad = (cardAngle * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    grabLocalX = dx * c + dy * s;
    grabLocalY = -dx * s + dy * c;

    wakePhysicsLoop();
  }

  function handleMove(e) {
    if (!isDragging) return;
    const pt = getStagePointer(e);
    const now = performance.now();
    const dtMove = Math.max(0.004, Math.min(0.05, (now - lastPointerSampleTime) / 1000));
    const instVx = (pt.x - pointerX) / dtMove;
    const instVy = (pt.y - pointerY) / dtMove;

    handVx = handVx * 0.5 + Math.max(-2200, Math.min(2200, instVx)) * 0.5;
    handVy = handVy * 0.5 + Math.max(-2200, Math.min(2200, instVy)) * 0.5;

    pointerX = pt.x;
    pointerY = pt.y;
    lastPointerSampleTime = now;
  }

  function onPointerRelease(e) {
    if (!isDragging) return;
    isDragging = false;
    root.classList.remove('is-dragging');

    if (e && e.pointerId !== undefined && root.releasePointerCapture) {
      try { root.releasePointerCapture(e.pointerId); } catch (_) {}
    }

    const elapsedSinceMove = (performance.now() - lastPointerSampleTime) / 1000;
    const flickFactor = elapsedSinceMove > 0.08 ? 0 : Math.max(0, 1 - elapsedSinceMove * 10);

    // Record exact tether extension at moment of release so reel-in is buttery smooth (zero teleport!)
    const curDist = Math.hypot(slotX - anchorX, slotY - anchorY);
    currentRopeLimit = Math.max(restLength, curDist);

    pendingThrow = {
      vx: handVx * flickFactor * 0.78,
      vy: handVy * flickFactor * 0.78
    };

    velTiltY += Math.max(-220, Math.min(220, pendingThrow.vx * 0.25));
    velTiltX += Math.max(-160, Math.min(160, -pendingThrow.vy * 0.2));
    handVx = 0;
    handVy = 0;
  }

  root.addEventListener('pointerdown', handleStart);
  window.addEventListener('pointermove', handleMove);
  window.addEventListener('pointerup', onPointerRelease);
  window.addEventListener('pointercancel', onPointerRelease);

  function solveRigidDistance(ax, ay, bx, by, targetDist, wA, wB) {
    const dx = bx - ax;
    const dy = by - ay;
    const dist = Math.hypot(dx, dy) || 0.0001;
    const diff = (dist - targetDist) / dist;
    const wSum = wA + wB;
    return [
      ax + dx * diff * (wA / wSum),
      ay + dy * diff * (wA / wSum),
      bx - dx * diff * (wB / wSum),
      by - dy * diff * (wB / wSum)
    ];
  }

  function solveRopeTether(px, py, ax, ay, maxDist) {
    const dx = px - ax;
    const dy = py - ay;
    const dist = Math.hypot(dx, dy);
    if (dist > maxDist && dist > 0.0001) {
      const ratio = maxDist / dist;
      return [
        ax + dx * ratio,
        ay + dy * ratio
      ];
    }
    return [px, py];
  }

  // Apply Rigid-Body Touch Constraint: moves exact touched spot (grabLocalX, grabLocalY)
  // to pointer (targetX, targetY) while generating true rotational torque around COM!
  function applyTouchConstraint(targetX, targetY, stiffness) {
    // Card spine unit vector (slot -> COM)
    const ux = (comX - slotX) / comDist;
    const uy = (comY - slotY) / comDist;
    // Right perpendicular unit vector in screen coordinates
    const px = uy;
    const py = -ux;

    // World coordinate of the touched point on the rigid card
    const gx = slotX + grabLocalX * px + grabLocalY * ux;
    const gy = slotY + grabLocalX * py + grabLocalY * uy;

    const errX = (targetX - gx) * stiffness;
    const errY = (targetY - gy) * stiffness;

    // Vector from COM to touched point
    const rx = gx - comX;
    const ry = gy - comY;
    const rSq = rx * rx + ry * ry;

    // Physical rigid-body mass vs rotational inertia partitioning
    // Center touch (rSq ~ 0) -> pure translation; Corner/edge touch -> translates + rotates around finger!
    const transShare = kRgSq / (kRgSq + rSq);
    const rotFactor = 1.0 / (kRgSq + rSq);

    // Torque delta angle (rx * errY - ry * errX) * rotFactor
    // Sign check: screen +x right, +y down; positive torque rotates (rx, ry) toward (errX, errY)
    const dTheta = Math.max(-0.45, Math.min(0.45, (rx * errY - ry * errX) * rotFactor));

    // Rotate spine vector around COM by dTheta and translate COM
    const newComX = comX + errX * transShare;
    const newComY = comY + errY * transShare;

    // Rotate (slot - com) by dTheta
    const relSlotX = slotX - comX;
    const relSlotY = slotY - comY;
    const cosT = Math.cos(dTheta);
    const sinT = Math.sin(dTheta);
    const rotSlotX = relSlotX * cosT - relSlotY * sinT;
    const rotSlotY = relSlotX * sinT + relSlotY * cosT;

    slotX = newComX + rotSlotX;
    slotY = newComY + rotSlotY;
    comX = newComX;
    comY = newComY;

    // Residual translational correction so the touch point locks cleanly under the finger without drift
    const ux2 = (comX - slotX) / comDist;
    const uy2 = (comY - slotY) / comDist;
    const gx2 = slotX + grabLocalX * uy2 + grabLocalY * ux2;
    const gy2 = slotY + grabLocalX * (-ux2) + grabLocalY * uy2;
    const remX = (targetX - gx2) * 0.45;
    const remY = (targetY - gy2) * 0.45;
    slotX += remX;
    slotY += remY;
    comX += remX;
    comY += remY;
  }

  function renderFrame(tautRatio) {
    const cardX = slotX - cardWidth / 2;
    const cardY = slotY - connectorOffsetY;

    root.style.transform = `translate3d(${cardX.toFixed(2)}px, ${cardY.toFixed(2)}px, 0px) rotate(${cardAngle.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;

    if (sheen) {
      const sheenX = 50 + tiltY * 1.4 + cardAngle * 0.4;
      const sheenY = 50 - tiltX * 1.4;
      sheen.style.setProperty('--sheen-pos', `${sheenX.toFixed(1)}% ${sheenY.toFixed(1)}%`);
    }

    if (wallShadow) {
      // Directional top-left studio light -> shadow casts down and right (+X, +Y)
      const liftRatio = Math.min(1.5, Math.max(0, (restLength - slotY) / 140 + (Math.abs(tiltY) + Math.abs(tiltX)) / 50));
      const shadowDistX = 22 + (slotX - anchorX) * 0.10 - tiltY * 0.42 + liftRatio * 10;
      const shadowDistY = 26 + Math.max(0, restLength - slotY) * 0.16 + Math.abs(tiltX) * 0.42 + liftRatio * 10;
      const blurPx = 15 + liftRatio * 8;
      const opacityVal = Math.max(0.45, Math.min(0.95, 0.85 - liftRatio * 0.25));
      wallShadow.style.transform = `translate3d(${shadowDistX.toFixed(1)}px, ${shadowDistY.toFixed(1)}px, -30px) scale(${(0.97 + liftRatio * 0.03).toFixed(3)})`;
      wallShadow.style.filter = `blur(${blurPx.toFixed(1)}px)`;
      wallShadow.style.opacity = opacityVal.toFixed(2);
    }

    const claspRad = (claspAngle * Math.PI) / 180;
    const joinX = slotX + Math.sin(claspRad) * tabAttachDist;
    const joinY = Math.max(3, slotY - Math.cos(claspRad) * tabAttachDist);

    // Cubic Bézier Strap Curve: enters the stitched tab tangentially aligned with clasp axis,
    // pulls crisp when taut, and drapes softly downward/outward when slack.
    const slackAmount = Math.max(0, 1 - tautRatio);
    const tangentLen = Math.min(48, Math.max(14, joinY * 0.35)) + slackAmount * 28;
    const sagOut = slackAmount * 26;
    const sagDrop = slackAmount * 44;

    const c1LeftX = anchorLeftX - sagOut * 0.5 + (joinX - anchorLeftX) * 0.12;
    const c1LeftY = Math.max(12, joinY * 0.38 + sagDrop);
    const c2LeftX = (joinX - 1.5) + Math.sin(claspRad) * tangentLen - sagOut * 0.3;
    const c2LeftY = Math.max(8, joinY - Math.cos(claspRad) * tangentLen + sagDrop * 0.5);

    const c1RightX = anchorRightX + sagOut * 0.5 + (joinX - anchorRightX) * 0.12;
    const c1RightY = Math.max(12, joinY * 0.38 + sagDrop);
    const c2RightX = (joinX + 1.5) + Math.sin(claspRad) * tangentLen + sagOut * 0.3;
    const c2RightY = Math.max(8, joinY - Math.cos(claspRad) * tangentLen + sagDrop * 0.5);

    const dLeft = `M ${anchorLeftX.toFixed(2)} ${anchorY.toFixed(2)} C ${c1LeftX.toFixed(2)} ${c1LeftY.toFixed(2)}, ${c2LeftX.toFixed(2)} ${c2LeftY.toFixed(2)}, ${(joinX - 1.5).toFixed(2)} ${joinY.toFixed(2)}`;
    const dRight = `M ${anchorRightX.toFixed(2)} ${anchorY.toFixed(2)} C ${c1RightX.toFixed(2)} ${c1RightY.toFixed(2)}, ${c2RightX.toFixed(2)} ${c2RightY.toFixed(2)}, ${(joinX + 1.5).toFixed(2)} ${joinY.toFixed(2)}`;

    leftStrap.setAttribute('d', dLeft);
    rightStrap.setAttribute('d', dRight);

    if (leftStrapShadow && rightStrapShadow && strapShadowGroup) {
      const shX = 20 + Math.max(0, restLength - slotY) * 0.09;
      const shY = 24 + Math.max(0, restLength - slotY) * 0.11;
      leftStrapShadow.setAttribute('d', dLeft);
      rightStrapShadow.setAttribute('d', dRight);
      strapShadowGroup.setAttribute('transform', `translate(${shX.toFixed(1)}, ${shY.toFixed(1)})`);
    }

    clasp.setAttribute('transform', `translate(${slotX.toFixed(2)}, ${slotY.toFixed(2)}) rotate(${claspAngle.toFixed(2)}, 0, 0)`);
  }

  function stepPhysics(now) {
    if (stage && stage.clientWidth > 100 && Math.abs(stageW - stage.clientWidth) > 5) {
      updateDimensions();
    }

    const rawDt = (now - lastTime) / 1000;
    lastTime = now;
    const dt = Math.min(0.032, Math.max(0.004, rawDt || 0.016));

    if (!isDragging && !isActive) {
      rafId = null;
      return;
    }

    if (isDragging && (performance.now() - lastPointerSampleTime) > 40) {
      handVx *= 0.8;
      handVy *= 0.8;
    }

    const substeps = 5;
    const subDt = dt / substeps;
    const subDtSq = subDt * subDt;
    const lowAmpDamp = !isDragging && Math.abs(cardAngle) < 5 ? 0.974 : AIR_DRAG;
    const frameDrag = Math.pow(lowAmpDamp, subDt * 60);

    // Seed release momentum cleanly on first free frame using true subDt
    if (!isDragging && pendingThrow) {
      [slotX, slotY, comX, comY] = solveRigidDistance(slotX, slotY, comX, comY, comDist, 0.5, 0.5);
      prevSlotX = slotX - pendingThrow.vx * 0.5 * subDt;
      prevSlotY = slotY - pendingThrow.vy * 0.5 * subDt;
      prevComX = comX - pendingThrow.vx * subDt;
      prevComY = comY - pendingThrow.vy * subDt;
      pendingThrow = null;
    }

    let curTautRatio = 1.0;

    for (let s = 0; s < substeps; s++) {
      if (isDragging) {
        // Free-Board Drag Mode: Real Verlet inertia + gravity + gentle strap pull + exact finger pin!
        const dragDamp = Math.pow(0.92, subDt * 60); // Responsive fluid air resistance while held
        const vxSlot = (slotX - prevSlotX) * dragDamp;
        const vySlot = (slotY - prevSlotY) * dragDamp;
        const vxCom = (comX - prevComX) * dragDamp;
        const vyCom = (comY - prevComY) * dragDamp;

        prevSlotX = slotX;
        prevSlotY = slotY;
        prevComX = comX;
        prevComY = comY;

        // Real gravity pulls unheld parts downward naturally around your finger!
        slotX += vxSlot;
        slotY += vySlot + GRAVITY * subDtSq;
        comX += vxCom;
        comY += vyCom + GRAVITY * subDtSq;

        // Gentle elastic lanyard pull toward top anchor when stretched past restLength
        // Weak enough that you can move freely ANYWHERE on the board, strong enough to lean/tug the top hook naturally!
        const sdx = slotX - anchorX;
        const sdy = slotY - anchorY;
        const sdist = Math.hypot(sdx, sdy);
        if (sdist > restLength && sdist > 0.001) {
          const excess = sdist - restLength;
          const elasticPull = Math.min(26, excess * 0.14); // Supple elastic strap force
          slotX -= (sdx / sdist) * elasticPull * 0.25;
          slotY -= (sdy / sdist) * elasticPull * 0.25;
        }

        // Enforce rigid card spine
        [slotX, slotY, comX, comY] = solveRigidDistance(slotX, slotY, comX, comY, comDist, 0.5, 0.5);

        // Pin exact touched spot directly to pointer with full rigid-body rotational torque!
        applyTouchConstraint(pointerX, pointerY, 0.72);
        [slotX, slotY, comX, comY] = solveRigidDistance(slotX, slotY, comX, comY, comDist, 0.5, 0.5);

        // Keep inside stage board bounds comfortably
        slotX = Math.max(50, Math.min(stageW - 50, slotX));
        slotY = Math.max(36, Math.min(stageH - 60, slotY));
        [slotX, slotY, comX, comY] = solveRigidDistance(slotX, slotY, comX, comY, comDist, 0.3, 0.7);
      } else {
        // Free Pendulum + Smooth Elastic Return Mode
        const vxSlot = (slotX - prevSlotX) * frameDrag;
        const vySlot = (slotY - prevSlotY) * frameDrag;
        const vxCom = (comX - prevComX) * frameDrag;
        const vyCom = (comY - prevComY) * frameDrag;

        prevSlotX = slotX;
        prevSlotY = slotY;
        prevComX = comX;
        prevComY = comY;

        slotX += vxSlot;
        slotY += vySlot + GRAVITY * subDtSq;
        comX += vxCom;
        comY += vyCom + GRAVITY * subDtSq;

        // Smoothly reel extended rope back to restLength without abrupt snap
        if (currentRopeLimit > restLength) {
          const reelRate = Math.max(4.5, (currentRopeLimit - restLength) * 7.5);
          currentRopeLimit = Math.max(restLength, currentRopeLimit - reelRate * subDt);
        }

        // Tether constraint with smooth reel-in limit -> becomes strict restLength pendulum once reeled in!
        [slotX, slotY] = solveRopeTether(slotX, slotY, anchorX, anchorY, currentRopeLimit);

        // Keep strap tab below ceiling & card inside stage
        const minFreeY = currentRopeLimit > restLength + 20 ? 36 : tabAttachDist + 6;
        slotY = Math.max(minFreeY, Math.min(stageH - 80, slotY));
        slotX = Math.max(50, Math.min(stageW - 50, slotX));

        // Rigid Card Spine Constraint
        [slotX, slotY, comX, comY] = solveRigidDistance(slotX, slotY, comX, comY, comDist, 0.25, 0.75);
        [slotX, slotY] = solveRopeTether(slotX, slotY, anchorX, anchorY, currentRopeLimit);
        slotY = Math.max(minFreeY, Math.min(stageH - 80, slotY));
        [slotX, slotY, comX, comY] = solveRigidDistance(slotX, slotY, comX, comY, comDist, 0.12, 0.88);
        [slotX, slotY] = solveRopeTether(slotX, slotY, anchorX, anchorY, currentRopeLimit);

        // Slot rim coupling when taut
        const strapDirX = slotX - anchorX;
        const strapDirY = Math.max(20, slotY - anchorY);
        const strapLen = Math.hypot(strapDirX, strapDirY);
        if (strapLen >= restLength * 0.85) {
          const sAngle = Math.atan2(strapDirX, strapDirY);
          const cAngle = Math.atan2(comX - slotX, comY - slotY);
          const diffAng = cAngle - sAngle;
          const maxPlay = 0.22; // ~12.5 deg real slot play
          if (Math.abs(diffAng) > maxPlay) {
            const excess = diffAng > 0 ? diffAng - maxPlay : diffAng + maxPlay;
            const targetCAngle = cAngle - excess * 0.35;
            comX = slotX + Math.sin(targetCAngle) * comDist;
            comY = slotY + Math.cos(targetCAngle) * comDist;
          }
        }
      }

      const strapLenNow = Math.hypot(slotX - anchorX, Math.max(10, slotY - anchorY));
      curTautRatio = Math.min(1, strapLenNow / restLength);
    }

    // Visual Angles
    const rawCardAngle = (-Math.atan2(comX - slotX, comY - slotY) * 180) / Math.PI;
    cardAngle = Math.max(-85, Math.min(85, rawCardAngle));

    const strapVecAngle = (-Math.atan2(slotX - anchorX, Math.max(20, slotY - anchorY)) * 180) / Math.PI;
    const strapBlend = isDragging
      ? Math.min(1, curTautRatio * 0.95)
      : Math.min(1, curTautRatio * 1.15);
    claspAngle = strapVecAngle * strapBlend + cardAngle * (1 - strapBlend);

    // 3D Yaw / Pitch Tilt Dynamics driven by off-center grab torque + hand inertia
    const slotVx = (slotX - prevSlotX) / subDt;
    const slotVy = (slotY - prevSlotY) / subDt;
    const comVx = (comX - prevComX) / subDt;

    if (isDragging) {
      const leverNormX = Math.max(-1.2, Math.min(1.2, grabLocalX / (cardWidth * 0.5)));
      const targetTiltY = Math.max(-34, Math.min(34, handVx * 0.032 - leverNormX * handVy * 0.025 + leverNormX * 6));
      const targetTiltX = Math.max(-26, Math.min(26, -handVy * 0.022));
      tiltY += (targetTiltY - tiltY) * 0.28;
      tiltX += (targetTiltX - tiltX) * 0.28;
      velTiltY = (targetTiltY - tiltY) * 4;
      velTiltX = (targetTiltX - tiltX) * 4;
    } else {
      const aeroFlutter = (comVx - slotVx) * 0.008;
      const accelTiltY = -44 * tiltY - 4.8 * velTiltY + aeroFlutter * 16;
      const accelTiltX = -48 * tiltX - 5.0 * velTiltX - slotVy * 0.01;
      velTiltY += accelTiltY * dt;
      velTiltX += accelTiltX * dt;
      tiltY = Math.max(-35, Math.min(35, tiltY + velTiltY * dt));
      tiltX = Math.max(-28, Math.min(28, tiltX + velTiltX * dt));
    }

    renderFrame(curTautRatio);

    if (!isDragging && currentRopeLimit <= restLength + 0.5) {
      const speedSlot = Math.hypot(slotX - prevSlotX, slotY - prevSlotY) / subDt;
      const speedCom = Math.hypot(comX - prevComX, comY - prevComY) / subDt;
      const targetSlotX = anchorX + REST_OFFSET_X;
      const targetComX = anchorX + REST_COM_OFFSET_X;
      const targetAngle = (-Math.atan2(targetComX - targetSlotX, REST_COM_OFFSET_Y) * 180) / Math.PI;
      const distFromRest = Math.hypot(slotX - targetSlotX, slotY - REST_OFFSET_Y) + Math.abs(comX - targetComX);
      if (
        speedSlot < 5.0 &&
        speedCom < 5.0 &&
        distFromRest < 2.2 &&
        Math.abs(cardAngle - targetAngle) < 0.4 &&
        Math.abs(tiltY + 3.0) < 0.4 &&
        Math.abs(tiltX - 2.0) < 0.4
      ) {
        snapToRest();
        renderFrame(1.0);
        rafId = null;
        return;
      }
    }

    rafId = requestAnimationFrame(stepPhysics);
  }

  triggerInitialSway();
}
