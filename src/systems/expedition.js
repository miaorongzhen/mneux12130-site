import { EXPEDITIONS, TRIAL_EVENTS } from '../data.js';

function shuffle(items, random) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

export function createRoute(expeditionId, random = Math.random) {
  const definition = EXPEDITIONS.find((entry) => entry.id === expeditionId) || EXPEDITIONS[0];
  if (definition.orderedEvents) return { id: definition.id, routeSeed: Math.floor(random() * 1000000000), eventIds: [...definition.orderedEvents], eventIndex: 0, active: true, completed: false };
  const eventIds = shuffle(definition.eventPool, random).slice(0, definition.length);
  if (definition.finalEvent) { eventIds.length = Math.min(eventIds.length, definition.length - 1); eventIds.push(definition.finalEvent); }
  return { id: definition.id, routeSeed: Math.floor(random() * 1000000000), eventIds, eventIndex: 0, active: true, completed: false };
}

export function expeditionDefinition(route) {
  return EXPEDITIONS.find((entry) => entry.id === route?.id) || EXPEDITIONS[0];
}

export function currentEvent(route) {
  if (!route || route.completed) return null;
  return TRIAL_EVENTS[route.eventIds[route.eventIndex]] || null;
}

export function advanceRoute(route) {
  route.eventIndex += 1;
  if (route.eventIndex >= route.eventIds.length) {
    route.completed = true;
    route.active = false;
  }
  return route;
}
