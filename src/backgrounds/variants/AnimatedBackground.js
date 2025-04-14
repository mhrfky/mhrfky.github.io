import BaseBackground from "../base/BaseBackground";

/**
 * AnimatedBackground - Background with animated elements
 * Typically used for the near layer with more complex animations
 */
class AnimatedBackground extends BaseBackground {
    constructor({
      id,
      type = 'animated',
      depth = 10,
      animationElements = [],
      baseStyle = {},
      animationFn = null,
      ...rest
    }) {
      super({ id, type, depth, ...rest });
      this.animationElements = animationElements;
      this.baseStyle = baseStyle;
      this.animationFn = animationFn;
    }
  
    // Generate style with animation state
    getStyle(scrollPosition, sectionProgress) {
      return {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        opacity: this.visible ? this.opacity : 0,
        zIndex: this.depth,
        transition: 'opacity 1s ease-in-out',
        pointerEvents: 'none',
        ...this.baseStyle
      };
    }
  
    // Calculate animation state for all elements
    getAnimationState(scrollPosition, sectionProgress) {
      if (!this.animationFn) return {};
      
      return this.animationFn(scrollPosition, sectionProgress);
    }
  
    // Render method for animated backgrounds
    render({ isActive, scrollPosition, sectionProgress }) {
      const style = this.getStyle(scrollPosition, sectionProgress);
      const animationState = this.getAnimationState(scrollPosition, sectionProgress);
      
      return {
        type: 'div',
        props: {
          className: `background-layer ${this.type}-layer`,
          style
        },
        children: this.animationElements.map((element, index) => {
          // Apply animation state to each element
          const elementState = animationState[element.id] || {};
          return {
            type: 'div',
            key: `${this.id}-element-${index}`,
            props: {
              className: `animation-element ${element.className || ''}`,
              style: {
                ...element.style,
                ...elementState
              }
            }
          };
        })
      };
    }
  }
  