import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  highlight?: boolean;
  prefix?: string;
  suffix?: ReactNode;
  className?: string; // Added for responsiveness reordering
}

const StatsCard = ({ icon, label, value, highlight, prefix, suffix, className }: StatsCardProps) => {
  return (
    <div className={cn(
      'rounded-xl border p-4 flex flex-col justify-between h-[100px]', // Fixed height and reduced padding
      highlight
        ? 'bg-[#1e1a1a] border-[#ff4444]/30'
        : 'bg-[#181515] border-[#2a2a2a]',
      className
    )}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-gray-400">
          {icon}
          <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
        </div>
        {suffix}
      </div>
      <div className="font-display font-bold text-3xl text-white">
        {prefix}{value}
      </div>
    </div>
  );
};

export default StatsCard;
