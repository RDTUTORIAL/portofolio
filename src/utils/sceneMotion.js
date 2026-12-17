export function getSceneMotion(tier, reducedMotion) {
  if (!reducedMotion && tier === 'HIGH') return { leaves: 6, bird: true, animate: true, symbols: 60 };
  if (!reducedMotion && tier === 'MEDIUM') return { leaves: 3, bird: false, animate: true, symbols: 30 };
  return { leaves: 0, bird: false, animate: false, symbols: !reducedMotion && tier === 'LOW' ? 12 : 0 };
}

export const MAX_FLIGHT_BANK = 0.085;

// These transforms reuse existing meshes even when heavier effects are disabled.
export function flightRoll(time, bank, reducedMotion) {
  if (reducedMotion) return 0;
  // Ease out the idle rock as the pilot leans into a turn.
  const idle = 0.072 * Math.sin(time * 2.05);
  return idle * Math.max(0, 1 - Math.abs(bank) / MAX_FLIGHT_BANK) - bank * 2;
}

export function studioCloudLift(time, robot, reducedMotion) {
  if (reducedMotion) return 0;
  return robot ? 0.135 * Math.sin(time * 2.32 + 2.4) : 0.15 * Math.sin(time * 2.65);
}
