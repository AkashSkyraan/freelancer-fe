import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

// TODO: put your real routes here, in step order.
// A route counts as that step when the URL equals the path or starts with "path/".
const defaultSteps = [
  { path: "/client-profile", label: "Profile" },
  { path: "/client-documents", label: "Documents" },
  { path: "/client-verification", label: "Verification" },
  { path: "/client-complete", label: "Complete" },
];

// width each step needs before the stepper starts scrolling sideways
const MIN_STEP_WIDTH_REM = 7;

const RouteStepper = ({ steps = defaultSteps }) => {
  const { pathname } = useLocation();
  const scrollRef = useRef(null);

  // which step the current route belongs to (falls back to the first)
  const found = steps.findIndex(
    ({ path }) => pathname === path || pathname.startsWith(`${path}/`),
  );
  const current = found === -1 ? 0 : found;

  // When the stepper overflows (mobile / tablet), slide the active step into view.
  // On laptop it fits, so nothing moves.
  useEffect(() => {
    const box = scrollRef.current;
    const item = box?.querySelector('[aria-current="step"]');
    if (!box || !item) return;
    if (box.scrollWidth <= box.clientWidth) return;

    box.scrollTo({
      left: item.offsetLeft - (box.clientWidth - item.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [current]);

  return (
    // sticky on every screen size. If your header is also sticky, change top-0
    // to the header height (top-14 sm:top-16).
    <div className="sticky top-0 z-30 w-full bg-transparent">
      <div className="mx-auto w-full max-w-5xl">
        <div
          ref={scrollRef}
          className="relative overflow-x-auto px-4 py-3 [-ms-overflow-style:none] [scrollbar-width:none] sm:px-6 [&::-webkit-scrollbar]:hidden"
        >
          <ol
            aria-label="Progress"
            className="flex w-full items-center"
            style={{ minWidth: `${steps.length * MIN_STEP_WIDTH_REM}rem` }}
          >
            {steps.map(({ path, label }, index) => {
              const isCurrent = index === current;
              const isDone = index < current;
              const isLast = index === steps.length - 1;

              return (
                <li
                  key={path}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`flex items-center ${isLast ? "" : "flex-1"}`}
                >
                  {/* circle */}
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-medium text-white transition-colors duration-300 ${
                      isCurrent
                        ? "bg-[#0088FF] shadow-[0_0_0_2px_#fff,0_0_0_3.5px_#0088FF]"
                        : isDone
                          ? "bg-[#0088FF]"
                          : "bg-[#b3b3b3]"
                    }`}
                  >
                    {index + 1}
                    <span className="sr-only">
                      {" "}
                      {label}
                      {isCurrent
                        ? " (current step)"
                        : isDone
                          ? " (completed)"
                          : ""}
                    </span>
                  </span>

                  {/* line to the next step */}
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className={`h-0.5 flex-1 transition-colors duration-300 ${
                        isDone ? "bg-[#0088FF]" : "bg-[#b3b3b3]"
                      }`}
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
};

export default RouteStepper;
