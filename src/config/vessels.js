export const VESSELS = [
  { id: 'explorer', name: 'Explorer Class', capabilities: { telescopeRange: 1e6, probeCapacity: 4, terraformPower: 0, timeMachineRange: 0, maxSpeed: 1e5 }, flightModes: ['free','orbital','warp'] },
  { id: 'terraformer', name: 'Terraformer Class', capabilities: { telescopeRange: 5e5, probeCapacity: 2, terraformPower: 100, timeMachineRange: 0, maxSpeed: 5e4 }, flightModes: ['free','orbital'] },
  { id: 'chronos', name: 'Chronos Class', capabilities: { telescopeRange: 2e5, probeCapacity: 1, terraformPower: 0, timeMachineRange: 1e4, maxSpeed: 2e5 }, flightModes: ['free','warp'] }
];