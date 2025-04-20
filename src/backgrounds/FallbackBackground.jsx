import React from 'react';

/**
 * Collection of reusable fallback backgrounds for different scene types
 */

/**
 * BlackFallbackBackground - Simple black background for general use
 * @param {Object} props
 * @param {Object} props.style - Additional styles to apply
 */
export const BlackFallbackBackground = ({ style = {} }) => (
  <div 
    style={{ 
      background: '#000000',
      height: '100%',
      width: '100%',
      ...style
    }} 
  />
);

/**
 * GradientFallbackBackground - Gradient background with customizable colors
 * @param {Object} props
 * @param {string} props.startColor - Start color for gradient
 * @param {string} props.endColor - End color for gradient
 * @param {string} props.direction - Direction of gradient (default: 180deg)
 * @param {Object} props.style - Additional styles to apply
 */
export const GradientFallbackBackground = ({ 
  startColor = '#000000', 
  endColor = '#1a1a2e',
  direction = '180deg',
  style = {}
}) => (
  <div 
    style={{ 
      background: `linear-gradient(${direction}, ${startColor}, ${endColor})`,
      height: '100%',
      width: '100%',
      ...style
    }} 
  />
);

/**
 * MatrixFallbackBackground - Matrix-themed fallback with loading text
 * @param {Object} props
 * @param {string} props.text - Text to display (default: "Loading...")
 * @param {Object} props.style - Additional styles to apply
 */
export const MatrixFallbackBackground = ({ 
  text = "Loading...",
  style = {}
}) => (
  <div 
    style={{ 
      background: '#000000',
      height: '100%',
      width: '100%',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      ...style
    }}
  >
    <div style={{ 
      color: '#00ff44', 
      fontFamily: 'monospace',
      fontSize: '1.2rem',
      textShadow: '0 0 5px rgba(0, 255, 68, 0.8)'
    }}>
      {text}
    </div>
  </div>
);

/**
 * AcademicFallbackBackground - Academic-themed gradient background
 * @param {Object} props
 * @param {Object} props.style - Additional styles to apply
 */
export const AcademicFallbackBackground = ({ style = {} }) => (
  <GradientFallbackBackground
    startColor="#000000"
    endColor="#1a1a2e"
    style={style}
  />
);

/**
 * TalentsFallbackBackground - Talents-themed gradient background
 * @param {Object} props
 * @param {Object} props.style - Additional styles to apply
 */
export const TalentsFallbackBackground = ({ style = {} }) => (
  <GradientFallbackBackground
    startColor="#000000"
    endColor="#2c3e50"
    style={style}
  />
);