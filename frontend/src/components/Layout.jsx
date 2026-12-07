import { useCallback, useEffect, useState } from "react";
import Navbar from "./Navbar.jsx";
import ServerWakeBanner from "./ServerWakeBanner.jsx";
import ServerWakeModal from "./ServerWakeModal.jsx";
import useServerWake from "../hooks/useServerWake.js";

const WAKE_NOTICE_DELAY_MS = 5000;

export default function Layout({ activePage, onNavigate, children }) {
  const { waking, elapsedMs, episode } = useServerWake();
  const [modalOpen, setModalOpen] = useState(false);
  const [dismissedEpisode, setDismissedEpisode] = useState(0);

  useEffect(() => {
    if (!waking) {
      setModalOpen(false);
      return;
    }

    if (elapsedMs >= WAKE_NOTICE_DELAY_MS && dismissedEpisode !== episode) {
      setModalOpen(true);
    }
  }, [waking, elapsedMs, episode, dismissedEpisode]);

  const handleCloseModal = useCallback(() => {
    setDismissedEpisode(episode);
    setModalOpen(false);
  }, [episode]);

  const handleOpenModal = useCallback(() => {
    setModalOpen(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#f4f5f2] text-stone-950">
      <Navbar activePage={activePage} onNavigate={onNavigate} onShowWakeInfo={handleOpenModal} />
      {waking && !modalOpen && dismissedEpisode === episode ? (
        <ServerWakeBanner elapsedMs={elapsedMs} onOpen={handleOpenModal} />
      ) : null}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      <ServerWakeModal elapsedMs={elapsedMs} onClose={handleCloseModal} open={modalOpen} waking={waking} />
    </div>
  );
}
