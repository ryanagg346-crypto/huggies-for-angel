import { useEffect, useRef, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Setup audio once
  useEffect(() => {
    audioRef.current = new Audio("/bgmusic.mp3");
    audioRef.current.loop = true;           // ♾️ loop forever
    audioRef.current.volume = 0.35;         // soft & romantic (adjust 0.2–0.45)
    audioRef.current.preload = "auto";

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    };
  }, []);

  // Play on first click anywhere
  useEffect(() => {
    if (hasInteracted) return;

    const handleFirstClick = () => {
      if (audioRef.current) {
        audioRef.current.play().catch((err) => {
          console.warn("Play failed (likely no gesture yet):", err);
        });
      }
      setHasInteracted(true);
      window.removeEventListener("click", handleFirstClick);
    };

    window.addEventListener("click", handleFirstClick);

    return () => window.removeEventListener("click", handleFirstClick);
  }, [hasInteracted]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />

        {/* Optional toggle button – appears after first interaction */}
        {hasInteracted && (
          <button
            onClick={() => {
              if (audioRef.current) {
                audioRef.current.paused
                  ? audioRef.current.play()
                  : audioRef.current.pause();
              }
            }}
            className="fixed bottom-6 right-6 z-50 px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white text-sm font-medium rounded-full shadow-xl backdrop-blur-md transition-all duration-300 flex items-center gap-2 border border-pink-300/30"
          >
            {audioRef.current?.paused ? "♡ Play" : "💕 Pause"}
          </button>
        )}

        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;