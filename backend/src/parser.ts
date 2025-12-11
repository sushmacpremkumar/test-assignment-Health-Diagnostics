// parser.ts
export interface DiagnosticEvent {
  id?: string;           // will be added later
  timestamp: string;
  vehicleId: string;
  level: string;
  code: string;
  message: string;
}

/**
 * Parses a single diagnostic log line into a DiagnosticEvent
 * Example line:
 * [2025-12-12 09:15:08] [VEHICLE_ID:1234] [ERROR] [CODE:U0420] [Steering angle sensor malfunction]
 */
export function parseDiagnosticLine(line: string): DiagnosticEvent | null {
  if (!line) return null;

  const regex = /^\[(.+?)\]\s+\[VEHICLE_ID:(.+?)\]\s+\[(.+?)\]\s+\[CODE:(.+?)\]\s+\[(.+)\]$/;
  const match = line.match(regex);

  if (!match) return null;

  const [, timestamp, vehicleId, level, code, message] = match;

  const event: DiagnosticEvent = {
    timestamp: timestamp.trim(),
    vehicleId: vehicleId.trim(),
    level: level.trim(),
    code: code.trim(),
    message: message.trim(),
  };

  console.log('Parsed event:', event); // ✅ debug
  return event;
}
