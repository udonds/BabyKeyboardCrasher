interface StartScreenProps {
  onStart: () => void;
}

export const StartScreen = ({ onStart }: StartScreenProps) => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-violet-500 via-fuchsia-500 to-amber-400 p-6 text-white">
      <div className="w-full max-w-2xl rounded-3xl bg-white/20 p-8 text-center backdrop-blur">
        <h1 className="text-4xl font-black tracking-tight md:text-5xl">
          BabyKeyBoardCrasher
        </h1>
        <p className="mt-4 text-lg font-semibold md:text-xl">
          1歳児向けキーボードお遊び & 打鍵ロガー
        </p>
        <p className="mt-6 text-sm md:text-base">
          Startで全画面を開始し、キーを自由に叩けます。
          <br />
          ダッシュボードは <span className="font-bold">Ctrl + Shift + D</span>
        </p>
        <button
          type="button"
          onClick={onStart}
          className="mt-8 rounded-full bg-white px-10 py-4 text-xl font-black text-violet-700 transition hover:scale-105 hover:bg-violet-100"
        >
          Start
        </button>
      </div>
    </div>
  );
};
