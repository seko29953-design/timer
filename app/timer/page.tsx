
"use client";

import { useEffect, useRef, useState } from "react";
import {
    Clock3,
    Play,
    Pause,
    RotateCcw,
    Maximize2,
    Minimize2,
    Settings2,
    Volume2,
    VolumeX,
    X,
} from "lucide-react";

export default function TimerPage() {
    const [duration, setDuration] = useState(300);
    const [remaining, setRemaining] = useState(300);
    const [running, setRunning] = useState(false);

    const [fullscreen, setFullscreen] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [sound, setSound] = useState(true);

    const [hours, setHours] = useState("0");
    const [minutes, setMinutes] = useState("5");
    const [seconds, setSeconds] = useState("0");

    // FIX: Do not initialize with new Date() during prerendering.
    const [now, setNow] = useState<Date | null>(null);

    const [completed, setCompleted] = useState(0);

    const containerRef = useRef<HTMLDivElement>(null);
    const endTimeRef = useRef<number | null>(null);
    const finishedRef = useRef(false);
    const soundRef = useRef(sound);

    // Keep sound setting updated without restarting the countdown.
    useEffect(() => {
        soundRef.current = sound;
    }, [sound]);

    // Live clock - runs only in the browser.
    useEffect(() => {
        setNow(new Date());

        const interval = window.setInterval(() => {
            setNow(new Date());
        }, 1000);

        return () => window.clearInterval(interval);
    }, []);

    // Countdown timer.
    useEffect(() => {
        if (!running) return;

        endTimeRef.current = Date.now() + remaining * 1000;

        const interval = window.setInterval(() => {
            const next = Math.max(
                0,
                Math.ceil(
                    ((endTimeRef.current ?? Date.now()) - Date.now()) / 1000
                )
            );

            setRemaining(next);

            if (next === 0) {
                window.clearInterval(interval);
                setRunning(false);

                if (!finishedRef.current) {
                    finishedRef.current = true;
                    setCompleted((prev) => prev + 1);

                    if (soundRef.current) {
                        playAlarm();
                    }
                }
            }
        }, 100);

        return () => window.clearInterval(interval);
    }, [running]);

    // Fullscreen listener.
    useEffect(() => {
        const handleFullscreen = () => {
            setFullscreen(
                document.fullscreenElement === containerRef.current
            );
        };

        document.addEventListener("fullscreenchange", handleFullscreen);

        return () => {
            document.removeEventListener(
                "fullscreenchange",
                handleFullscreen
            );
        };
    }, []);

    // Alarm sound.
    const playAlarm = () => {
        try {
            const AudioClass = window.AudioContext;
            const audio = new AudioClass();

            const oscillator = audio.createOscillator();
            const gain = audio.createGain();

            oscillator.connect(gain);
            gain.connect(audio.destination);

            oscillator.type = "sine";
            oscillator.frequency.value = 880;
            gain.gain.value = 0.15;

            oscillator.start();

            gain.gain.exponentialRampToValueAtTime(
                0.001,
                audio.currentTime + 2
            );

            oscillator.stop(audio.currentTime + 2);
            oscillator.onended = () => audio.close();
        } catch (error) {
            console.error("Alarm error:", error);
        }
    };

    // Format countdown time.
    const formatTime = (value: number) => {
        const h = Math.floor(value / 3600);
        const m = Math.floor((value % 3600) / 60);
        const s = value % 60;

        return [h, m, s]
            .map((v) => String(v).padStart(2, "0"))
            .join(":");
    };

    // Fullscreen.
    const toggleFullscreen = async () => {
        try {
            if (!document.fullscreenElement) {
                await containerRef.current?.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch (error) {
            console.error("Fullscreen error:", error);
        }
    };

    // Start timer.
    const startTimer = () => {
        if (remaining <= 0) {
            setRemaining(duration);
        }

        finishedRef.current = false;
        setRunning(true);
    };

    // Pause timer.
    const pauseTimer = () => {
        setRunning(false);
    };

    // Reset timer.
    const resetTimer = () => {
        setRunning(false);
        setRemaining(duration);
        finishedRef.current = false;
        endTimeRef.current = null;
    };

    // Apply custom time.
    const applyCustomTime = () => {
        const h = Number(hours);
        const m = Number(minutes);
        const s = Number(seconds);

        if (
            !Number.isInteger(h) ||
            !Number.isInteger(m) ||
            !Number.isInteger(s) ||
            h < 0 || h > 99 ||
            m < 0 || m > 59 ||
            s < 0 || s > 59
        ) {
            alert("Please enter valid time.");
            return;
        }

        const total = h * 3600 + m * 60 + s;

        if (total <= 0) {
            alert("Please enter a time greater than zero.");
            return;
        }

        setRunning(false);
        setDuration(total);
        setRemaining(total);

        finishedRef.current = false;
        endTimeRef.current = null;
        setShowSettings(false);
    };

    // Preset time.
    const selectPreset = (value: number) => {
        setRunning(false);
        setDuration(value);
        setRemaining(value);

        finishedRef.current = false;
        endTimeRef.current = null;

        setHours(String(Math.floor(value / 3600)));
        setMinutes(String(Math.floor((value % 3600) / 60)));
        setSeconds(String(value % 60));
    };

    // Progress.
    const progress =
        duration > 0
            ? ((duration - remaining) / duration) * 100
            : 0;

    // Safe live clock values.
    const dateText = now
        ? new Intl.DateTimeFormat("km-KH", {
            weekday: "long",
            day: "2-digit",
            month: "long",
            year: "numeric",
        }).format(now)
        : "";

    const clockText = now
        ? now.toLocaleTimeString("en-GB", {
            hour12: false,
        })
        : "--:--:--";

    const presets = [
        { label: "១ នាទី", value: 60 },
        { label: "៥ នាទី", value: 300 },
        { label: "១០ នាទី", value: 600 },
        { label: "១៥ នាទី", value: 900 },
        { label: "៣០ នាទី", value: 1800 },
        { label: "១ ម៉ោង", value: 3600 },
    ];

    return (
        <main
            ref={containerRef}
            className=" relative min-h-screen overflow-hidden text-white bg-[#304a7f] p-4"
        >
            {/* BACKGROUND */}
            <div className="absolute inset-0 pointer-events-none">
                <div
                    className="absolute inset-0 bg-cover bg-center opacity-20"
                    style={{
                        backgroundImage: "url('/building.jpg')",
                    }}
                />

                <div className="absolute inset-0 bg-[#243d73]/50" />

                <div className="absolute inset-0 bg-gradient-to-b from-[#526b9b]/40 via-transparent to-[#172e5b]/50" />
            </div>

            <div className="relative z-10">

                {/* HEADER */}
                <header className="flex justify-between items-center pb-4">

                    {/* BRAND */}
                    <div className="flex items-center gap-4">
                        <img
                            src="https://seko29953-design.github.io/timer/fsa-logo.png"
                            alt="FSA Logo"
                            className="w-12 h-12 object-contain"
                        />

                        <div>
                            <div className="text-[12px] moul-regular">
                                អាជ្ញាធរសេវាហិរញ្ញវត្ថុមិនមែនធនាគារ
                            </div>

                            <hr className="border-gray-300 border-3 mt-1" />

                            <div className="text-[13px]">
                                Non-Bank Financial Services Authority
                            </div>
                        </div>
                    </div>

                    <div>
                        <button
                            onClick={toggleFullscreen}
                            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-[#fff] transition"
                        >
                            {fullscreen
                                ? <Minimize2 size={19} />
                                : <Maximize2 size={19} />}
                        </button>
                    </div>
                </header>

                {/* MAIN DISPLAY */}
                <section className="flex-1 min-h-[540px] rounded-[30px] border border-white/20 bg-white/[0.10] backdrop-blur-md shadow-[0_10px_50px_rgba(0,0,0,0.10)] p-5 md:p-8 flex flex-col">
                    {/* MAIN TIMER */}
                    <div className="flex-1 flex flex-col items-center justify-center py-1 kantumruyPro-regular">

                        {/* DIGITAL TIMER */}
                        <div className="digital-clock text-[80px] md:text-[160px]">
                            {formatTime(remaining)}
                        </div>
                    </div>

                    {/* CONTROL BUTTONS */}
                    <div className="flex flex-wrap items-center justify-center gap-3 border-t border-white/15 pt-6 kantumruyPro-regular">

                        <button
                            onClick={resetTimer}
                            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 transition"
                        >
                            <RotateCcw size={19} />
                            កំណត់ឡើងវិញ
                        </button>

                        <button
                            onClick={() => setShowSettings(true)}
                            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 transition"
                        >
                            <Settings2 size={19} />
                            កំណត់ម៉ោង
                        </button>

                        <button
                            onClick={() => setSound((prev) => !prev)}
                            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 transition"
                        >
                            {sound
                                ? <Volume2 size={19} />
                                : <VolumeX size={19} />}

                            សំឡេង
                        </button>

                        <button
                            onClick={running ? pauseTimer : startTimer}
                            className="flex items-center gap-2 px-9 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-white transition shadow-lg"
                        >
                            {running
                                ? <Pause size={20} />
                                : <Play size={20} />}

                            {running ? "ផ្អាក" : "ចាប់ផ្តើម"}
                        </button>


                    </div>
                </section>

                {/* FOOTER */}
                <footer className="text-center pt-5 text-xs md:text-sm text-blue-100/60 kantumruyPro-regular">
                    ប្រព័ន្ធគ្រប់គ្រងពេលវេលា · TIME MANAGEMENT SYSTEM © 2026
                </footer>
            </div>

            {/* SETTINGS MODAL */}
            {showSettings && (
                <div className="fixed inset-0 z-50 bg-[#081a3a]/50 backdrop-blur-sm flex items-center justify-center p-4">

                    <div className="w-full max-w-lg rounded-3xl border border-white/20 bg-[#304a7f] shadow-2xl p-6 md:p-8">

                        {/* MODAL HEADER */}
                        <div className="flex items-center justify-between mb-7 kantumruyPro-regular">
                            <div>
                                <h2 className="text-2xl text-yellow-400 moul-regular">
                                    កំណត់ពេលវេលា
                                </h2>

                                <p className="text-sm text-blue-100/70">
                                    Custom Timer Settings
                                </p>
                            </div>

                            <button
                                onClick={() => setShowSettings(false)}
                                className="p-2 rounded-lg bg-white/10 hover:bg-white/20"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        {/* CUSTOM TIME INPUTS */}
                        <div className="grid grid-cols-3 gap-3 mb-6 kantumruyPro-regular">

                            <div>
                                <label className="text-sm text-blue-100 block mb-2">
                                    ម៉ោង
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    max="99"
                                    value={hours}
                                    onChange={(e) => setHours(e.target.value)}
                                    className="w-full bg-white/10 border border-white/20 rounded-xl p-4 text-center text-2xl text-white outline-none focus:border-yellow-400"
                                />
                            </div>

                            <div>
                                <label className="text-sm text-blue-100 block mb-2">
                                    នាទី
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    max="59"
                                    value={minutes}
                                    onChange={(e) => setMinutes(e.target.value)}
                                    className="w-full bg-white/10 border border-white/20 rounded-xl p-4 text-center text-2xl text-white outline-none focus:border-yellow-400"
                                />
                            </div>

                            <div>
                                <label className="text-sm text-blue-100 block mb-2">
                                    វិនាទី
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    max="59"
                                    value={seconds}
                                    onChange={(e) => setSeconds(e.target.value)}
                                    className="w-full bg-white/10 border border-white/20 rounded-xl p-4 text-center text-2xl text-white outline-none focus:border-yellow-400"
                                />
                            </div>
                        </div>

                        {/* PRESETS */}
                        <h3 className="text-sm text-yellow-400 mb-3 moul-regular">
                            កំណត់ពេលវេលារហ័ស
                        </h3>

                        <div className="grid grid-cols-3 gap-2 mb-7 kantumruyPro-regular">
                            {presets.map((preset) => (
                                <button
                                    key={preset.value}
                                    onClick={() => selectPreset(preset.value)}
                                    className="rounded-xl p-3 bg-white/10 border border-white/10 hover:bg-white/20 text-sm font-semibold transition"
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>

                        {/* SAVE */}
                        <button
                            onClick={applyCustomTime}
                            className="w-full rounded-xl bg-green-600 hover:bg-green-700 text-[#fff] py-4 transition kantumruyPro-regular"
                        >
                            រក្សាទុកការកំណត់
                        </button>
                    </div>
                </div>
            )}
        </main>
    );
}
