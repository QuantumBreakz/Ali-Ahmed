import { useCurrentFrame } from "remotion";
import { Chapter, color, FPS, mono, s, sans, serif, Stage, tween, useReveal } from "./theme";

export const ASYNCIO_DURATION = s(26);

// Chart geometry (1920 x 1080 stage)
const CH = { x: 560, y: 300, w: 1180 };
const SEC = 5.2; // seconds shown on the axis
const xOf = (t: number) => CH.x + (t / SEC) * CH.w;

// Measured on Python 3.13.7 and 3.14.3: async with asyncio.timeout(1.0)
const ROWS = [
  { label: "retry loop, bare except", end: 5.01, outcome: "no error · 5.01 s", bad: true },
  { label: "blocking time.sleep(3)", end: 3.01, outcome: "no error · 3.01 s", bad: true },
  { label: "slow cleanup in finally", end: 3.0, outcome: "TimeoutError · 2 s late", bad: true },
];

function Bar({ y, end, sim, tone, dim }: { y: number; end: number; sim: number; tone: string; dim: string }) {
  const w = (Math.min(sim, end) / SEC) * CH.w;
  return (
    <div
      style={{
        position: "absolute",
        left: CH.x,
        top: y,
        width: w,
        height: 46,
        borderRadius: 8,
        background: dim,
        borderRight: w > 2 ? `6px solid ${tone}` : undefined,
      }}
    />
  );
}

function Axis({ opacity, sim }: { opacity: number; sim: number }) {
  const lit = sim >= 1;
  return (
    <div style={{ opacity }}>
      {[0, 1, 2, 3, 4, 5].map((t) => (
        <div key={t} style={{ position: "absolute", left: xOf(t), top: CH.y - 40, height: 470, width: 1, background: color.line }}>
          <div style={{ position: "absolute", top: 478, left: -22, fontFamily: mono, fontSize: 24, color: color.faint, whiteSpace: "nowrap" }}>
            {t} s
          </div>
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          left: xOf(1) - 3,
          top: CH.y - 60,
          height: 490,
          width: 6,
          background: color.accent,
          boxShadow: lit ? `0 0 28px ${color.accent}` : "none",
        }}
      />
      <div style={{ position: "absolute", left: xOf(1) + 16, top: CH.y - 66, fontFamily: mono, fontSize: 26, color: color.accent }}>deadline</div>
    </div>
  );
}

const STEPS = ["Deadline passes", "Loop gets a turn", "task.cancel()", "Next await raises", "finally runs", "TimeoutError"];
const BREAKS: Record<number, string> = { 1: "blocking code", 3: "bare except", 4: "slow cleanup" };

export function AsyncioDeadline() {
  const f = useCurrentFrame();

  // Act 1: the happy path (0.4–6 s). Simulated clock runs 0 → 1.4 s.
  const act1 = Math.min(tween(f, 0.4, 1.0, 0, 1), tween(f, 5.4, 5.9, 1, 0, "inOut"));
  const sim1 = tween(f, 1.6, 3.4, 0, 1.4, "inOut");
  const stamp1 = tween(f, 3.0, 3.5, 0, 1);

  // Act 2: three ways it overruns (6–13.6 s). Clock runs 0 → 5.2 s.
  const act2 = Math.min(tween(f, 6.0, 6.6, 0, 1), tween(f, 13.2, 13.7, 1, 0, "inOut"));
  const sim2 = tween(f, 6.8, 11.6, 0, 5.2, "inOut");

  // Act 3: the mechanism (13.8–20 s)
  const act3 = Math.min(tween(f, 13.8, 14.4, 0, 1), tween(f, 19.6, 20.1, 1, 0, "inOut"));
  const stepLit = (i: number) => tween(f, 14.6 + i * 0.55, 15.0 + i * 0.55, 0, 1);
  const breakLit = tween(f, 18.0, 18.5, 0, 1);

  // Act 4: fixes (20.2–26 s)
  const fixes = [
    ["Catch Exception, not BaseException", "1.00 s"],
    ["Cap cleanup with its own 0.2 s timeout", "1.20 s"],
    ["Blocking work → to_thread + a stop flag", "thread stops at 1.05 s"],
    ["Must return on time? asyncio.wait + cancel", "1.00 s"],
  ];

  return (
    <Stage>
      <Chapter
        items={[
          { at: 0.4, text: "01 · A 1-second timeout" },
          { at: 6.0, text: "02 · Three ways it runs long" },
          { at: 13.8, text: "03 · Why: it's a cancellation request" },
          { at: 20.2, text: "04 · The fixes, measured" },
        ]}
      />

      {/* Act 1 */}
      <div style={{ opacity: act1 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 92, textAlign: "center", fontFamily: mono, fontSize: 60, color: color.ink }}>
          async with asyncio.timeout(<span style={{ color: color.accent }}>1.0</span>):
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 172, textAlign: "center", fontFamily: mono, fontSize: 40, color: color.muted }}>
          await asyncio.sleep(5)
        </div>
        <Axis opacity={1} sim={sim1} />
        <div style={{ position: "absolute", left: 140, width: 390, top: CH.y + 110, textAlign: "right", fontFamily: mono, fontSize: 30 }}>
          normal await
        </div>
        <Bar y={CH.y + 100} end={1.0} sim={sim1} tone={color.accent} dim={color.accentDim} />
        <div
          style={{
            position: "absolute",
            left: xOf(1) + 30,
            top: CH.y + 104,
            fontFamily: sans,
            fontSize: 36,
            color: color.accent,
            opacity: stamp1,
            transform: `scale(${0.9 + 0.1 * stamp1})`,
          }}
        >
          TimeoutError at 1.00 s ✓
        </div>
        <div style={{ position: "absolute", right: 120, top: CH.y + 300, fontFamily: mono, fontSize: 64, color: color.ink }}>{sim1.toFixed(2)} s</div>
      </div>

      {/* Act 2 */}
      <div style={{ opacity: act2 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 130, textAlign: "center", fontFamily: serif, fontSize: 60 }}>
          Same timeout. Three common bugs.
        </div>
        <Axis opacity={1} sim={sim2} />
        {ROWS.map((r, i) => {
          const y = CH.y + 40 + i * 130;
          const stamp = sim2 >= r.end ? 1 : 0;
          return (
            <div key={r.label}>
              <div style={{ position: "absolute", left: 80, width: 450, top: y + 8, textAlign: "right", fontFamily: mono, fontSize: 28 }}>
                {r.label}
              </div>
              <Bar y={y} end={r.end} sim={sim2} tone={color.warm} dim={color.warmDim} />
              <div
                style={{
                  position: "absolute",
                  ...(r.end > 4 ? { right: 1920 - xOf(r.end) + 24, textAlign: "right" as const } : { left: xOf(r.end) + 26 }),
                  top: y + 6,
                  fontFamily: sans,
                  fontSize: 32,
                  color: color.warm,
                  opacity: stamp,
                  whiteSpace: "nowrap",
                }}
              >
                {r.outcome}
              </div>
            </div>
          );
        })}
        <div style={{ position: "absolute", right: 120, top: 860, fontFamily: mono, fontSize: 56, color: color.ink }}>{sim2.toFixed(2)} s</div>
      </div>

      {/* Act 3 */}
      <div style={{ opacity: act3 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 170, textAlign: "center", fontFamily: serif, fontSize: 62 }}>
          A timeout is a cancellation request,
          <br />
          delivered at the next <span style={{ fontFamily: mono, color: color.accent }}>await</span>
        </div>
        {STEPS.map((st, i) => {
          const x = 110 + i * 290;
          const lit = stepLit(i);
          const last = i === STEPS.length - 1;
          return (
            <div key={st}>
              <div
                style={{
                  position: "absolute",
                  left: x,
                  top: 470,
                  width: 250,
                  height: 140,
                  borderRadius: 16,
                  border: `2px solid ${lit > 0.5 ? (last ? color.accent : color.muted) : color.line}`,
                  background: last && lit > 0.5 ? color.accentDim : color.surface,
                  opacity: 0.35 + 0.65 * lit,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  fontFamily: sans,
                  fontSize: 30,
                  lineHeight: 1.2,
                  padding: 16,
                  boxSizing: "border-box",
                  color: last ? color.accent : color.ink,
                }}
              >
                {st}
              </div>
              {BREAKS[i] && (
                <div style={{ opacity: breakLit }}>
                  <div style={{ position: "absolute", left: x + 124, top: 612, width: 3, height: 70, background: color.warm }} />
                  <div
                    style={{
                      position: "absolute",
                      left: x,
                      top: 684,
                      width: 250,
                      padding: "16px 0",
                      textAlign: "center",
                      borderRadius: 12,
                      background: color.warmDim,
                      border: `2px solid ${color.warm}`,
                      fontFamily: sans,
                      fontSize: 28,
                      color: color.warm,
                    }}
                  >
                    ✗ {BREAKS[i]}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Act 4 */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: serif, fontSize: 64, ...useReveal(20.3) }}>
        4 of 6 cases overran. 2 raised nothing.
      </div>
      {fixes.map(([fix, result], i) => (
        <div
          key={fix}
          style={{
            position: "absolute",
            left: 260,
            width: 1400,
            top: 330 + i * 130,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "26px 40px",
            boxSizing: "border-box",
            borderRadius: 16,
            background: color.surface,
            border: `1px solid ${color.line}`,
            ...useReveal(21.0 + i * 0.6),
          }}
        >
          <span style={{ fontFamily: sans, fontSize: 36, color: color.ink }}>{fix}</span>
          <span style={{ fontFamily: mono, fontSize: 30, color: color.accent }}>{result}</span>
        </div>
      ))}
    </Stage>
  );
}
