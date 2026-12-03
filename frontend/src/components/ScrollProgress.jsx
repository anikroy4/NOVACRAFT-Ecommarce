import { useEffect, useRef } from 'react';
import { attachScrollProgressFallback } from '../utils/formAriaSync.js';

export default function ScrollProgress() {
  const barRef = useRef(null);

  useEffect(() => attachScrollProgressFallback(barRef.current), []);

  return <div ref={barRef} className="scroll-progress" aria-hidden="true" />;
}
