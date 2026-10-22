import { useEffect, useState } from "react";
import { Alert } from "antd";

// Props:
//   purpose   – "success" | "error"
//   message   – text to show
//   alignment – "top-left" | "top-center" | "top-right" |
//               "bottom-left" | "bottom-center" | "bottom-right"   (default "top-right")
//   duration  – auto close in ms, 0 = stay until closed          (default 4000)
//   onClose   – called when it closes (timer or X button)        (optional)

// Where the toast sits. Mobile: always 16px from the edges (full width).
const positionClasses = {
  "top-left": "top-4 left-4",
  "top-center": "top-4 left-1/2 -translate-x-1/2",
  "top-right": "top-4 right-4",
  "bottom-left": "bottom-4 left-4",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2",
  "bottom-right": "bottom-4 right-4",
};

// Look of each purpose
const purposeStyles = {
  error: {
    alert: "!border-red-300 !bg-red-100",
    icon: "text-red-600",
  },
  success: {
    alert: "!border-green-300 !bg-green-100",
    icon: "text-green-600",
  },
};

const svgProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

// warning triangle (error)
const WarningIcon = ({ className }) => (
  <svg {...svgProps} className={`h-5 w-5 ${className}`}>
    <path d="M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
    <path d="M12 9.5v4" />
    <circle cx="12" cy="16.8" r="0.5" fill="currentColor" />
  </svg>
);

// check circle (success)
const SuccessIcon = ({ className }) => (
  <svg {...svgProps} className={`h-5 w-5 ${className}`}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12.5 3 3 5-6" />
  </svg>
);

const CloseIcon = () => (
  <svg {...svgProps} className="h-4 w-4 text-gray-900">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

const ToastMessage = ({
  purpose = "success",
  message,
  alignment = "top-right",
  duration = 4000,
  onClose,
}) => {
  const [visible, setVisible] = useState(true);

  const type = purpose === "error" ? "error" : "success";
  const styles = purposeStyles[type];

  const handleClose = () => {
    setVisible(false);
    onClose?.();
  };

  // show again whenever a new message arrives
  useEffect(() => {
    setVisible(true);
  }, [message, purpose]);

  // auto close
  useEffect(() => {
    if (!visible || !duration) return;
    const timer = setTimeout(handleClose, duration);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, duration, message]);

  if (!visible || !message) return null;

  return (
    // outer: position. inner: animation (so the centered translate never conflicts)
    <div
      className={`fixed z-[1100] w-[calc(100%-2rem)] sm:w-96 ${
        positionClasses[alignment] ?? positionClasses["top-right"]
      }`}
    >
      <style>{`
        @keyframes toast-in {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .toast-in { animation: toast-in 0.2s ease-out; }
        @media (prefers-reduced-motion: reduce) { .toast-in { animation: none; } }
      `}</style>

      <div className="toast-in">
        <Alert
          type={type}
          showIcon
          icon={
            type === "error" ? (
              <WarningIcon className={styles.icon} />
            ) : (
              <SuccessIcon className={styles.icon} />
            )
          }
          message={message}
          closable
          closeIcon={<CloseIcon />}
          onClose={handleClose}
          className={`${styles.alert} !items-center !rounded-lg !border !px-4 !py-3 !shadow-md [&_.ant-alert-icon]:!mr-3 [&_.ant-alert-message]:!break-words [&_.ant-alert-message]:!text-sm [&_.ant-alert-message]:!text-gray-900 sm:[&_.ant-alert-message]:!text-base`}
        />
      </div>
    </div>
  );
};

export default ToastMessage;
