'use client';
import CountUp from 'react-countup';

type AnimatedStatCounterProps = {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
};

export default function AnimatedStatCounter({
  value,
  prefix = '',
  suffix = '',
  decimals = 2,
  className = '',
}: AnimatedStatCounterProps) {
  return (
    <CountUp
      end={value}
      prefix={prefix}
      suffix={suffix}
      decimals={value % 1 === 0 ? 0 : decimals}
      duration={1.5}
      separator=","
      className={className}
    />
  );
}
