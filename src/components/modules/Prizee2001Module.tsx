import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { RetroNavigationState } from '../../types/retro';
import { buildWaybackUrl, calculateBubzReward } from '../../utils/retroLogic';
import { RetroModuleHandle } from './Google1998Module';

interface PrizeeModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

type PrizeeGame = 'bubulle' | 'snake' | 'breakout';

const PRIZEE_STORAGE_KEY = 'retroweb_prizee_v1';
const SCRATCH_SYMBOLS = ['🐠', '⭐', '💎', '🍀', '🎁'];

function generateTicketSymbols(): string[] {
  const roll = Math.random();
  if (roll < 0.28) {
    const sym = SCRATCH_SYMBOLS[Math.floor(Math.random() * SCRATCH_SYMBOLS.length)];
    return [sym, sym, sym];
  }
  return [
    SCRATCH_SYMBOLS[Math.floor(Math.random() * SCRATCH_SYMBOLS.length)],
    SCRATCH_SYMBOLS[Math.floor(Math.random() * SCRATCH_SYMBOLS.length)],
    SCRATCH_SYMBOLS[Math.floor(Math.random() * SCRATCH_SYMBOLS.length)],
  ];
}

export const Prizee2001Module = forwardRef<RetroModuleHandle, PrizeeModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [activeGame, setActiveGame] = useState<PrizeeGame>('bubulle');

    const [bubz, setBubz] = useState<number>(() => {
      try {
        const raw = localStorage.getItem(PRIZEE_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (typeof parsed.bubz === 'number') return parsed.bubz;
        }
      } catch {
        // ignore
      }
      return 12.4;
    });

    const [bestSnake, setBestSnake] = useState<number>(() => {
      try {
        const raw = localStorage.getItem(PRIZEE_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (typeof parsed.bestSnake === 'number') return parsed.bestSnake;
        }
      } catch {
        // ignore
      }
      return 0;
    });

    const [bestBreakout, setBestBreakout] = useState<number>(() => {
      try {
        const raw = localStorage.getItem(PRIZEE_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (typeof parsed.bestBreakout === 'number') return parsed.bestBreakout;
        }
      } catch {
        // ignore
      }
      return 0;
    });

    // --- Jeu 1 : Ticket à gratter Bubulle ---
    const [ticketsLeft, setTicketsLeft] = useState(3);
    const [ticketSymbols, setTicketSymbols] = useState<string[]>(() => generateTicketSymbols());
    const [scratched, setScratched] = useState<boolean[]>([false, false, false]);
    const [ticketClaimed, setTicketClaimed] = useState(false);
    const [ticketResult, setTicketResult] = useState<string | null>(null);
    const isPointerScratchingRef = useRef(false);

    // --- Jeu 2 : Snake 1999 ---
    const snakeCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const [snakeRunning, setSnakeRunning] = useState(false);
    const [snakeScore, setSnakeScore] = useState(0);
    const [snakeGameOver, setSnakeGameOver] = useState(false);
    const snakeStateRef = useRef({
      body: [
        { x: 7, y: 7 },
        { x: 6, y: 7 },
        { x: 5, y: 7 },
      ],
      dir: { x: 1, y: 0 },
      nextDir: { x: 1, y: 0 },
      food: { x: 11, y: 7 },
      score: 0,
    });

    // --- Jeu 3 : Casse-Briques Flash ---
    const breakoutCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const [breakoutRunning, setBreakoutRunning] = useState(false);
    const [breakoutScore, setBreakoutScore] = useState(0);
    const [breakoutStatus, setBreakoutStatus] = useState<'ready' | 'playing' | 'won' | 'lost'>('ready');
    const breakoutStateRef = useRef({
      paddleX: 115,
      ballX: 150,
      ballY: 220,
      dx: 2.6,
      dy: -2.8,
      bricks: [] as { x: number; y: number; alive: boolean; color: string }[],
      score: 0,
    });

    useEffect(() => {
      try {
        localStorage.setItem(
          PRIZEE_STORAGE_KEY,
          JSON.stringify({ bubz: Number(bubz.toFixed(2)), bestSnake, bestBreakout })
        );
      } catch {
        // ignore
      }
    }, [bubz, bestSnake, bestBreakout]);

    // Pause arcade loops if user switches away from Prizee
    useEffect(() => {
      if (!isActive) {
        setSnakeRunning(false);
        setBreakoutRunning(false);
      }
    }, [isActive]);

    useImperativeHandle(ref, () => ({
      goBack: () => setActiveGame('bubulle'),
      goHome: () => setActiveGame('bubulle'),
    }));

    useEffect(() => {
      if (!isActive) return;
      onNavChange({
        url: `http://www.prizee.com/jeux/${activeGame}.swf`,
        waybackUrl: buildWaybackUrl('http://www.prizee.com/', '20010815'),
        canGoBack: activeGame !== 'bubulle',
      });
    }, [isActive, activeGame, onNavChange]);

    // --- Bubulle Scratch logic ---
    const scratchCell = useCallback(
      (idx: number) => {
        if (ticketsLeft <= 0 && !scratched.some(Boolean)) return;
        setScratched((prev) => {
          if (prev[idx]) return prev;
          const next = [...prev];
          next[idx] = true;
          if (next.every(Boolean) && !ticketClaimed) {
            const reward = calculateBubzReward(ticketSymbols);
            setTicketClaimed(true);
            setTicketResult(reward.label);
            setBubz((b) => Number((b + reward.bubz).toFixed(2)));
            setTicketsLeft((t) => Math.max(0, t - 1));
          }
          return next;
        });
      },
      [ticketsLeft, scratched, ticketClaimed, ticketSymbols]
    );

    const nextTicket = () => {
      if (ticketsLeft <= 0) return;
      setTicketSymbols(generateTicketSymbols());
      setScratched([false, false, false]);
      setTicketClaimed(false);
      setTicketResult(null);
    };

    const rechargeTickets = () => {
      setTicketsLeft(3);
      setTicketSymbols(generateTicketSymbols());
      setScratched([false, false, false]);
      setTicketClaimed(false);
      setTicketResult(null);
    };

    // --- Snake 1999 logic ---
    const drawSnake = useCallback(() => {
      const canvas = snakeCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const grid = 14;
      const cell = canvas.width / grid;

      ctx.fillStyle = '#9BBC0F';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle retro LCD grid
      ctx.strokeStyle = 'rgba(15, 56, 15, 0.12)';
      for (let i = 0; i <= grid; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cell, 0);
        ctx.lineTo(i * cell, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * cell);
        ctx.lineTo(canvas.width, i * cell);
        ctx.stroke();
      }

      const st = snakeStateRef.current;
      // Food
      ctx.fillStyle = '#0F380F';
      ctx.fillRect(st.food.x * cell + 3, st.food.y * cell + 3, cell - 6, cell - 6);

      // Snake body
      st.body.forEach((seg, i) => {
        ctx.fillStyle = i === 0 ? '#0F380F' : '#306230';
        ctx.fillRect(seg.x * cell + 1, seg.y * cell + 1, cell - 2, cell - 2);
      });
    }, []);

    const startSnake = () => {
      snakeStateRef.current = {
        body: [
          { x: 7, y: 7 },
          { x: 6, y: 7 },
          { x: 5, y: 7 },
        ],
        dir: { x: 1, y: 0 },
        nextDir: { x: 1, y: 0 },
        food: { x: 11, y: 7 },
        score: 0,
      };
      setSnakeScore(0);
      setSnakeGameOver(false);
      setSnakeRunning(true);
      drawSnake();
    };

    const setSnakeDirection = (dx: number, dy: number) => {
      const cur = snakeStateRef.current.dir;
      if (cur.x === -dx && cur.y === -dy) return;
      snakeStateRef.current.nextDir = { x: dx, y: dy };
    };

    useEffect(() => {
      drawSnake();
    }, [drawSnake, activeGame]);

    useEffect(() => {
      if (!snakeRunning || activeGame !== 'snake' || !isActive) return;

      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSnakeDirection(0, -1);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSnakeDirection(0, 1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setSnakeDirection(-1, 0);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setSnakeDirection(1, 0);
        }
      };
      window.addEventListener('keydown', onKey);

      const timer = window.setInterval(() => {
        const st = snakeStateRef.current;
        st.dir = st.nextDir;
        const head = { x: st.body[0].x + st.dir.x, y: st.body[0].y + st.dir.y };
        const grid = 14;

        if (
          head.x < 0 ||
          head.x >= grid ||
          head.y < 0 ||
          head.y >= grid ||
          st.body.some((s) => s.x === head.x && s.y === head.y)
        ) {
          setSnakeRunning(false);
          setSnakeGameOver(true);
          return;
        }

        const nextBody = [head, ...st.body];
        if (head.x === st.food.x && head.y === st.food.y) {
          st.score += 10;
          setSnakeScore(st.score);
          setBestSnake((prev) => Math.max(prev, st.score));
          setBubz((b) => Number((b + 0.15).toFixed(2)));
          st.food = {
            x: Math.floor(Math.random() * grid),
            y: Math.floor(Math.random() * grid),
          };
        } else {
          nextBody.pop();
        }
        st.body = nextBody;
        drawSnake();
      }, 165);

      return () => {
        window.removeEventListener('keydown', onKey);
        window.clearInterval(timer);
      };
    }, [snakeRunning, activeGame, isActive, drawSnake]);

    // --- Casse-Briques Flash logic ---
    const initBreakoutBricks = () => {
      const colors = ['#FF3366', '#FF9900', '#FFCC00', '#33CC33'];
      const bricks: { x: number; y: number; alive: boolean; color: string }[] = [];
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 6; col++) {
          bricks.push({
            x: 12 + col * 47,
            y: 18 + row * 20,
            alive: true,
            color: colors[row],
          });
        }
      }
      return bricks;
    };

    const drawBreakout = useCallback(() => {
      const canvas = breakoutCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const st = breakoutStateRef.current;
      ctx.fillStyle = '#0B1736';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Bricks
      st.bricks.forEach((br) => {
        if (!br.alive) return;
        ctx.fillStyle = br.color;
        ctx.fillRect(br.x, br.y, 42, 14);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1;
        ctx.strokeRect(br.x, br.y, 42, 14);
      });

      // Paddle
      ctx.fillStyle = '#FFCC00';
      ctx.fillRect(st.paddleX, canvas.height - 20, 70, 10);

      // Ball
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(st.ballX, st.ballY, 6, 0, Math.PI * 2);
      ctx.fill();
    }, []);

    const startBreakout = () => {
      breakoutStateRef.current = {
        paddleX: 115,
        ballX: 150,
        ballY: 215,
        dx: 2.5,
        dy: -2.8,
        bricks: initBreakoutBricks(),
        score: 0,
      };
      setBreakoutScore(0);
      setBreakoutStatus('playing');
      setBreakoutRunning(true);
      drawBreakout();
    };

    useEffect(() => {
      if (breakoutStateRef.current.bricks.length === 0) {
        breakoutStateRef.current.bricks = initBreakoutBricks();
      }
      drawBreakout();
    }, [drawBreakout, activeGame]);

    useEffect(() => {
      if (!breakoutRunning || activeGame !== 'breakout' || !isActive) return;

      let animId = 0;
      const tick = () => {
        const canvas = breakoutCanvasRef.current;
        if (!canvas) return;
        const st = breakoutStateRef.current;

        st.ballX += st.dx;
        st.ballY += st.dy;

        if (st.ballX <= 6 || st.ballX >= canvas.width - 6) st.dx = -st.dx;
        if (st.ballY <= 6) st.dy = -st.dy;

        // Paddle bounce
        if (
          st.ballY >= canvas.height - 26 &&
          st.ballY <= canvas.height - 14 &&
          st.ballX >= st.paddleX &&
          st.ballX <= st.paddleX + 70 &&
          st.dy > 0
        ) {
          st.dy = -st.dy;
          const offset = (st.ballX - (st.paddleX + 35)) / 35;
          st.dx = offset * 3.6;
        }

        // Bricks collision
        let remaining = 0;
        for (const br of st.bricks) {
          if (!br.alive) continue;
          remaining += 1;
          if (
            st.ballX >= br.x - 4 &&
            st.ballX <= br.x + 46 &&
            st.ballY >= br.y - 4 &&
            st.ballY <= br.y + 18
          ) {
            br.alive = false;
            remaining -= 1;
            st.dy = -st.dy;
            st.score += 20;
            setBreakoutScore(st.score);
            setBestBreakout((prev) => Math.max(prev, st.score));
            setBubz((b) => Number((b + 0.1).toFixed(2)));
            break;
          }
        }

        if (remaining === 0) {
          setBreakoutRunning(false);
          setBreakoutStatus('won');
          setBubz((b) => Number((b + 1.5).toFixed(2)));
          drawBreakout();
          return;
        }

        if (st.ballY > canvas.height + 6) {
          setBreakoutRunning(false);
          setBreakoutStatus('lost');
          drawBreakout();
          return;
        }

        drawBreakout();
        animId = window.requestAnimationFrame(tick);
      };

      animId = window.requestAnimationFrame(tick);
      return () => window.cancelAnimationFrame(animId);
    }, [breakoutRunning, activeGame, isActive, drawBreakout]);

    const movePaddleFromClientX = (clientX: number) => {
      const canvas = breakoutCanvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const ratio = canvas.width / rect.width;
      const x = (clientX - rect.left) * ratio - 35;
      breakoutStateRef.current.paddleX = Math.max(0, Math.min(canvas.width - 70, x));
      drawBreakout();
    };

    const leaderboard = [
      { name: 'Bubulle_King59', bubz: 84.5 },
      { name: 'Diabolo_2001', bubz: 62.2 },
      { name: 'Vous (Joueur RétroWeb)', bubz },
      { name: 'Kouki_Fan', bubz: 9.8 },
    ].sort((a, b) => b.bubz - a.bubz);

    return (
      <div className="min-h-[calc(100vh-148px)] w-full bg-[#0055AA] px-[6px] py-[10px] font-retro-sans text-[#111111]">
        <div className="mx-auto max-w-[880px] border-2 border-[#FFCC00] bg-white">
          {/* En-tête Prizee / Flash 2001 */}
          <header className="border-b-4 border-[#FFCC00] bg-gradient-to-r from-[#0066CC] via-[#0088EE] to-[#0055AA] px-[12px] py-[10px] text-white">
            <div className="flex flex-wrap items-center justify-between gap-[8px]">
              <div>
                <div className="text-[24px] font-black tracking-tight text-[#FFDD00]">
                  PRIZEE<span className="text-white">.COM</span>{' '}
                  <span className="text-[12px] font-bold text-[#CCF2FF]">— Jeux Flash 2001</span>
                </div>
                <div className="text-[11px] text-[#E0F4FF]">
                  Grattez, jouez et cumulez des Bubz avec Bubulle &amp; Diabolo !
                </div>
              </div>
              <div className="border-2 border-[#FFCC00] bg-[#003366] px-[12px] py-[6px] text-center">
                <div className="text-[10px] uppercase text-[#FFDD00]">Ma Cagnotte</div>
                <div className="font-retro-mono text-[18px] font-bold text-white">
                  {bubz.toFixed(2).replace('.', ',')} Bubz
                </div>
              </div>
            </div>
          </header>

          {/* Onglets des 3 mini-jeux */}
          <div className="flex flex-wrap items-center gap-[6px] border-b border-[#99C2E6] bg-[#E8F4FF] p-[8px]">
            {(
              [
                { id: 'bubulle', label: '🐠 Ticket « Bubulle »' },
                { id: 'snake', label: `🐍 Snake 1999 (Record : ${bestSnake})` },
                { id: 'breakout', label: `🧱 Casse-Briques Flash (Record : ${bestBreakout})` },
              ] as { id: PrizeeGame; label: string }[]
            ).map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  setSnakeRunning(false);
                  setBreakoutRunning(false);
                  setActiveGame(g.id);
                }}
                className={`win98-btn min-h-[42px] cursor-pointer px-[12px] text-[12px] font-bold ${
                  activeGame === g.id ? 'bg-[#FFCC00] text-[#003366]' : 'text-[#000000]'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          {/* Contenu : Jeu actif + Classement Bubz */}
          <div className="grid grid-cols-1 gap-[12px] p-[12px] md:grid-cols-12">
            <div className="md:col-span-8">
              {/* MINI-JEU 1 : TICKET À GRATTER BUBULLE */}
              {activeGame === 'bubulle' && (
                <div className="border-2 border-[#0077CC] bg-[#F2FAFF] p-[12px] space-y-[10px]">
                  <div className="flex flex-wrap items-center justify-between gap-[6px]">
                    <h2 className="text-[16px] font-bold text-[#0055AA]">
                      🐠 Ticket à gratter « Bubulle »
                    </h2>
                    <span className="border border-[#0077CC] bg-white px-[8px] py-[2px] text-[12px] font-bold text-[#0055AA]">
                      Tickets restants : {ticketsLeft} / 3
                    </span>
                  </div>
                  <p className="text-[12px] text-[#333333]">
                    Touchez ou glissez le doigt sur les 3 cases argentées pour découvrir les symboles cachés !
                  </p>

                  {/* Zone à gratter tactile 3 cases */}
                  <div
                    className="grid grid-cols-3 gap-[10px] border-2 border-[#FFCC00] bg-[#0077CC] p-[12px]"
                    onPointerDown={() => {
                      isPointerScratchingRef.current = true;
                    }}
                    onPointerUp={() => {
                      isPointerScratchingRef.current = false;
                    }}
                    onPointerLeave={() => {
                      isPointerScratchingRef.current = false;
                    }}
                  >
                    {ticketSymbols.map((sym, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => scratchCell(idx)}
                        onPointerEnter={() => {
                          if (isPointerScratchingRef.current) scratchCell(idx);
                        }}
                        aria-label={`Case à gratter numéro ${idx + 1}`}
                        className={`flex h-[84px] cursor-pointer flex-col items-center justify-center border-2 text-center select-none ${
                          scratched[idx]
                            ? 'border-[#FFCC00] bg-[#FFFDF0] text-[34px]'
                            : 'border-[#FFFFFF] bg-[#B8C0CC] text-[12px] font-bold text-[#333333] hover:bg-[#CDD4DF]'
                        }`}
                      >
                        {scratched[idx] ? sym : 'GRATTER 🪙'}
                      </button>
                    ))}
                  </div>

                  {ticketResult && (
                    <div className="border-2 border-[#008800] bg-[#E8FFE8] p-[8px] text-center text-[13px] font-bold text-[#005500]">
                      🎉 {ticketResult}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-[8px]">
                    {ticketClaimed && ticketsLeft > 0 && (
                      <button
                        type="button"
                        onClick={nextTicket}
                        className="win98-btn min-h-[42px] cursor-pointer px-[14px] text-[12px] font-bold"
                      >
                        🎫 Nouveau ticket Bubulle →
                      </button>
                    )}
                    {ticketsLeft === 0 && (
                      <button
                        type="button"
                        onClick={rechargeTickets}
                        className="win98-btn min-h-[42px] cursor-pointer bg-[#FFCC00] px-[14px] text-[12px] font-bold"
                      >
                        🔄 Recharger 3 tickets gratuits
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* MINI-JEU 2 : SNAKE 1999 */}
              {activeGame === 'snake' && (
                <div className="border-2 border-[#306230] bg-[#F4FAEC] p-[12px] flex flex-col items-center space-y-[10px]">
                  <div className="flex w-full flex-wrap items-center justify-between gap-[6px]">
                    <h2 className="text-[16px] font-bold text-[#0F380F]">🐍 Snake 1999</h2>
                    <div className="font-retro-mono text-[13px] font-bold text-[#0F380F]">
                      Score : {snakeScore} | Record : {bestSnake}
                    </div>
                  </div>

                  <canvas
                    ref={snakeCanvasRef}
                    width={252}
                    height={252}
                    className="border-4 border-[#0F380F] bg-[#9BBC0F]"
                  />

                  {snakeGameOver && (
                    <div className="border border-[#CC0000] bg-[#FFF0F0] px-[10px] py-[4px] text-[12px] font-bold text-[#990000]">
                      Perdu ! Score final : {snakeScore} points.
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-[8px]">
                    <button
                      type="button"
                      onClick={startSnake}
                      className="win98-btn min-h-[42px] cursor-pointer px-[14px] text-[13px] font-bold"
                    >
                      {snakeRunning ? '↺ Recommencer' : '▶ Jouer à Snake'}
                    </button>
                    {snakeRunning && (
                      <button
                        type="button"
                        onClick={() => setSnakeRunning(false)}
                        className="win98-btn min-h-[42px] cursor-pointer px-[12px] text-[12px] font-bold"
                      >
                        ❚❚ Pause
                      </button>
                    )}
                  </div>

                  {/* Boutons directionnels tactiles (≥ 44px) */}
                  <div className="grid grid-cols-3 gap-[6px] pt-[2px]">
                    <div />
                    <button
                      type="button"
                      onClick={() => setSnakeDirection(0, -1)}
                      aria-label="Snake Haut"
                      className="win98-btn h-[46px] w-[54px] cursor-pointer text-[18px] font-bold"
                    >
                      ▲
                    </button>
                    <div />
                    <button
                      type="button"
                      onClick={() => setSnakeDirection(-1, 0)}
                      aria-label="Snake Gauche"
                      className="win98-btn h-[46px] w-[54px] cursor-pointer text-[18px] font-bold"
                    >
                      ◀
                    </button>
                    <button
                      type="button"
                      onClick={() => setSnakeDirection(0, 1)}
                      aria-label="Snake Bas"
                      className="win98-btn h-[46px] w-[54px] cursor-pointer text-[18px] font-bold"
                    >
                      ▼
                    </button>
                    <button
                      type="button"
                      onClick={() => setSnakeDirection(1, 0)}
                      aria-label="Snake Droite"
                      className="win98-btn h-[46px] w-[54px] cursor-pointer text-[18px] font-bold"
                    >
                      ▶
                    </button>
                  </div>
                </div>
              )}

              {/* MINI-JEU 3 : CASSE-BRIQUES FLASH */}
              {activeGame === 'breakout' && (
                <div className="border-2 border-[#003399] bg-[#F2F6FF] p-[12px] flex flex-col items-center space-y-[10px]">
                  <div className="flex w-full flex-wrap items-center justify-between gap-[6px]">
                    <h2 className="text-[16px] font-bold text-[#003399]">🧱 Casse-Briques Flash</h2>
                    <div className="font-retro-mono text-[13px] font-bold text-[#003399]">
                      Score : {breakoutScore} | Record : {bestBreakout}
                    </div>
                  </div>

                  <p className="text-center text-[11.5px] text-[#333333]">
                    Glissez votre doigt ou la souris sur l’écran (ou utilisez les boutons) pour déplacer la raquette.
                  </p>

                  <canvas
                    ref={breakoutCanvasRef}
                    width={300}
                    height={250}
                    onMouseMove={(e) => movePaddleFromClientX(e.clientX)}
                    onTouchMove={(e) => {
                      if (e.touches[0]) movePaddleFromClientX(e.touches[0].clientX);
                    }}
                    className="max-w-full touch-none border-4 border-[#003399] bg-[#0B1736]"
                  />

                  {breakoutStatus === 'won' && (
                    <div className="border border-[#007700] bg-[#E8FFE8] px-[10px] py-[4px] text-[12px] font-bold text-[#005500]">
                      🏆 Victoire ! Toutes les briques cassées : +1,50 Bubz bonus !
                    </div>
                  )}
                  {breakoutStatus === 'lost' && (
                    <div className="border border-[#CC0000] bg-[#FFF0F0] px-[10px] py-[4px] text-[12px] font-bold text-[#990000]">
                      Balle perdue ! Score : {breakoutScore} points.
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-[8px]">
                    <button
                      type="button"
                      onClick={() => {
                        breakoutStateRef.current.paddleX = Math.max(0, breakoutStateRef.current.paddleX - 28);
                        drawBreakout();
                      }}
                      aria-label="Déplacer la raquette à gauche"
                      className="win98-btn min-h-[44px] min-w-[54px] cursor-pointer text-[16px] font-bold"
                    >
                      ◀
                    </button>
                    <button
                      type="button"
                      onClick={startBreakout}
                      className="win98-btn min-h-[44px] cursor-pointer px-[14px] text-[13px] font-bold"
                    >
                      {breakoutRunning ? '↺ Relancer' : '▶ Lancer la balle'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        breakoutStateRef.current.paddleX = Math.min(230, breakoutStateRef.current.paddleX + 28);
                        drawBreakout();
                      }}
                      aria-label="Déplacer la raquette à droite"
                      className="win98-btn min-h-[44px] min-w-[54px] cursor-pointer text-[16px] font-bold"
                    >
                      ▶
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Colonne droite : Classement Bubz + Cadeaux 2001 */}
            <aside className="space-y-[10px] md:col-span-4">
              <div className="border border-[#0077CC] bg-[#FFFDF0] p-[10px]">
                <div className="border-b border-[#FFCC00] pb-[4px] text-[13px] font-bold text-[#0055AA]">
                  🏆 Classement Bubz
                </div>
                <ol className="mt-[6px] space-y-[4px] text-[12px]">
                  {leaderboard.map((row, idx) => (
                    <li
                      key={row.name}
                      className={`flex items-center justify-between px-[4px] py-[2px] ${
                        row.name.startsWith('Vous') ? 'bg-[#FFE699] font-bold text-[#003366]' : ''
                      }`}
                    >
                      <span>
                        {idx + 1}. {row.name}
                      </span>
                      <span className="font-retro-mono">{row.bubz.toFixed(2).replace('.', ',')} Bz</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="border border-[#99C2E6] bg-[#F5FAFF] p-[10px] text-[12px]">
                <div className="font-bold text-[#0055AA]">🎁 Boutique Cadeaux 2001</div>
                <ul className="mt-[6px] space-y-[4px] text-[11.5px] text-[#333333]">
                  <li>• Peluche Bubulle — 15,00 Bubz</li>
                  <li>• Tapis de souris Prizee — 25,00 Bubz</li>
                  <li>• Chèque Cadeau 100 F — 80,00 Bubz</li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </div>
    );
  }
);

Prizee2001Module.displayName = 'Prizee2001Module';
