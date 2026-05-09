import { motion } from "framer-motion";
import kodaOrb from "@/assets/koda-orb.png";

interface KodaOrbProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  sm: "w-16 h-16",
  md: "w-32 h-32",
  lg: "w-64 h-64 md:w-80 md:h-80",
};

const KodaOrb = ({ size = "lg", className = "" }: KodaOrbProps) => (
  <motion.div
    className={`relative ${sizes[size]} ${className}`}
    animate={{ y: [0, -15, 0], rotate: [0, 5, 0] }}
    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
  >
    <img src={kodaOrb} alt="Koda AI Assistant" className="w-full h-full object-contain drop-shadow-2xl" />
    <div className="absolute inset-0 rounded-full bg-cobalt/10 blur-3xl -z-10" />
  </motion.div>
);

export default KodaOrb;
