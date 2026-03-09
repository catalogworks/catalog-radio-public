type ProgressBarProps = {
  totalProgress: number;
};

const ProgressBar = ({ totalProgress }: ProgressBarProps) => {
  return (
    <div className="fixed top-15 inset-x-0 z-50">
      <div className="w-full bg-secondary">
        <div
          className="h-1 rounded-full bg-primary transition-all"
          style={{ transform: `translateX(-${100 - (totalProgress || 0)}%)` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
