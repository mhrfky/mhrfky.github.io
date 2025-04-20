import React from 'react';
import Section from '../sections/base/Section';
import SceneOptimizer from './SceneOptimizer';

/**
 * Factory function to create a section with an optimized background
 * 
 * This function:
 * 1. Takes all the normal parameters for creating a section
 * 2. Automatically wraps the background in a SceneOptimizer
 * 3. Returns a configured section instance
 * 
 * @param {Object} options
 * @param {string} options.id - Unique ID for the section
 * @param {React.ComponentType} options.backgroundComponent - The scene component
 * @param {Object} options.backgroundProps - Props for the background component
 * @param {Array<React.ReactNode>} options.contentComponents - Content to display
 * @param {Object} options.sceneConfig - Optional scene config with init/dispose methods
 * @param {React.ReactNode} options.fallback - Custom fallback for when scene is not visible
 * @param {number} options.bufferPx - Buffer zone in pixels
 * @param {string|number} options.height - Height of the section (optional)
 */
const createOptimizedSection = ({
  id,
  backgroundComponent,
  backgroundProps = {},
  contentComponents = [],
  sceneConfig = null,
  fallback = null,
  bufferPx = 200,
  height = null
}) => {
  // Create the optimized background component using SceneOptimizer
  const OptimizedBackground = (props) => (
    <SceneOptimizer
      Component={backgroundComponent}
      sceneConfig={sceneConfig}
      fallback={fallback}
      bufferPx={bufferPx}
      componentProps={props}
    />
  );
  
  // Create and return a section instance with the optimized background
  return new Section({
    id,
    ...(height && { height }), // Only include height if provided
    backgroundComponent: OptimizedBackground,
    backgroundProps,
    contentComponents
  });
};

export default createOptimizedSection;