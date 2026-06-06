import { motion } from 'framer-motion';

export default function IsometricCard({ children, className = '' }) {
  return (
    <motion.div
      className={`isometric-card ${className}`}
      initial={{ transform: 'perspective(1000px) rotateX(10deg) rotateY(-5deg)' }}
      whileHover={{ transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg)' }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
}
