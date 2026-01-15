// FloatingCard.jsx
const FloatingCard = ({ children }) => {
  return (
    <div
      className="
        relative
        w-full
        max-w-md
        rounded-3xl
        border border-white/10
        bg-white/5
        backdrop-blur-2xl
        shadow-[0_18px_60px_rgba(15,23,42,0.55)]
        px-8
        py-9
      "
    >
      {/* gradient ring */}
      <div className="pointer-events-none absolute -inset-px rounded-3xl bg-gradient-to-br from-blue-500/40 via-sky-400/10 to-emerald-400/50 opacity-70" />
      <div className="relative">{children}</div>
    </div>
  );
};

export default FloatingCard;
