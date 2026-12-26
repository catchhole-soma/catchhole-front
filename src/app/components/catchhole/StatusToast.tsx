import { useEffect } from 'react';
import { motion } from 'motion/react';
import { Check, Clock3 } from 'lucide-react';
import { C } from './constants';

interface Props {
  message: string | null;
  success?: boolean;
  onClose: () => void;
}

export function StatusToast({ message, success = false, onClose }: Props) {
  const Icon = success ? Check : Clock3;
  useEffect(() => {
    if (!message) return;
    const timeoutId = window.setTimeout(onClose, 2_500);
    return () => window.clearTimeout(timeoutId);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <motion.div
      role="status"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed', left: '50%', bottom: 28, zIndex: 400,
        transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 8,
        padding: '11px 16px', borderRadius: 8, background: C.surface,
        border: `1px solid ${C.primary}55`, boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
        color: C.t1, fontSize: 13, fontWeight: 600,
      }}
    >
      <Icon size={15} color={C.primary} />
      {message}
    </motion.div>
  );
}
