const fs = require('fs');
const path = require('path');

const filesToMerge = [
  'src/components/CustomCursor.jsx',
  'src/components/AmbientBackground.jsx',
  'src/sections/LoadingScreen.jsx',
  'src/sections/HeroSection.jsx',
  'src/sections/MarqueeTicker.jsx',
  'src/sections/AboutSection.jsx',
  'src/sections/StatsSection.jsx',
  'src/sections/ProjectsSection.jsx',
  'src/sections/ServicesSection.jsx',
  'src/sections/ManifestoSection.jsx',
  'src/sections/ContactSection.jsx',
  'src/sections/Footer.jsx'
];

let masterImports = `import React, { useState, useEffect, useRef } from 'react';
import ReactLenis from 'lenis/react';
import { motion, AnimatePresence, useScroll, useTransform, useVelocity, useAnimationFrame, useSpring, useMotionValue, useAnimation, useInView } from 'framer-motion';
import { Github, Linkedin, Instagram, ArrowDown, ExternalLink, Globe, Smartphone, BrainCircuit, ShoppingCart, Building2, Palette, Copy, Check } from 'lucide-react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PointMaterial, Points } from '@react-three/drei';
import * as random from 'maath/random/dist/maath-random.esm';
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const wrapFn = (min, max, v) => {
  const rangeSize = max - min;
  return ((((v - min) % rangeSize) + rangeSize) % rangeSize) + min;
};
`;

let mergedContent = '';

for (const file of filesToMerge) {
  let content = fs.readFileSync(path.join(__dirname, file), 'utf-8');
  
  // Remove all imports
  content = content.replace(/^import\s+.*?from\s+['"].*?['"];?\n/gm, '');
  content = content.replace(/^import\s+['"].*?['"];?\n/gm, '');
  
  // Remove exports
  content = content.replace(/^export\s+default\s+.*?;?\n?/gm, '');

  // Remove individual wrap definitions
  content = content.replace(/const wrap = \(min, max, v\) => \{[\s\S]*?return[\s\S]*?\};\n?/gm, '');
  
  // Replace wrap() calls with wrapFn()
  content = content.replace(/\bwrap\(/g, 'wrapFn(');
  
  mergedContent += `\n// --- ${file} ---\n` + content;
}

// Resolve duplicate ParallaxText
// In MarqueeTicker, it is ParallaxText. In Footer, it is also ParallaxText.
// We rename the one in Footer to ParallaxTextFooter.
mergedContent = mergedContent.replace(/const ParallaxText = \(\{ children, baseVelocity = 100 \}\)/, 'const ParallaxTextFooter = ({ children, baseVelocity = 100 })');
mergedContent = mergedContent.replace(/<ParallaxText baseVelocity=\{3\}>/g, '<ParallaxTextFooter baseVelocity={3}>');
mergedContent = mergedContent.replace(/<\/ParallaxText>/g, '</ParallaxTextFooter>');

const appContent = fs.readFileSync(path.join(__dirname, 'src/App.jsx'), 'utf-8');
let finalApp = appContent.replace(/^import\s+.*?from\s+['"].*?['"];?\n/gm, '');
finalApp = finalApp.replace(/^import\s+['"].*?['"];?\n/gm, '');

const finalFileContent = masterImports + mergedContent + '\n// --- App.jsx ---\n' + finalApp;

fs.writeFileSync(path.join(__dirname, 'src/App.jsx'), finalFileContent);
