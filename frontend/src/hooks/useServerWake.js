import { useEffect, useState } from "react";
import { subscribeToServerWake } from "../api/client.js";

export default function useServerWake() {
  const [status, setStatus] = useState({ waking: false, elapsedMs: 0, episode: 0 });

  useEffect(() => subscribeToServerWake(setStatus), []);

  return status;
}
