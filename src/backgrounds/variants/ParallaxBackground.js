import BaseBackground from '../base/BaseBackground';

class ParallaxBackground extends BaseBackground {
    constructor({
      id,
      type = 'parallax',
      depth = 0,
      parallaxFactor = 0.1,
      imageSrc = null,
      gradient = null,
      backgroundColor = null,
      backgroundSize = 'cover',
      backgroundPosition = 'center',
      backgroundRepeat = 'no-repeat',
      ...rest
    }) {
      super({ id, type, depth, ...rest });
      this.parallaxFactor = parallaxFactor;
      this.imageSrc = imageSrc;
      this.gradient = gradient;
      this.backgroundColor = backgroundColor;
      this.backgroundSize = backgroundSize;
      this.backgroundPosition = backgroundPosition;
      this.backgroundRepeat = backgroundRepeat;
    }
  
    // Calculate parallax offset
    getParallaxOffset(scrollPosition) {
      return scrollPosition * this.parallaxFactor;
    }
  
    // Generate complete style object
    getStyle(scrollPosition, sectionProgress) {
      const parallaxOffset = this.getParallaxOffset(scrollPosition);
      
      // Build the background property
      let background = this.backgroundColor || '';
      if (this.gradient) {
        background = this.gradient;
      }
      
      return {








          
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        transform: `translateY(-${parallaxOffset}px)`,
        opacity: this.visible ? this.opacity : 0,
        zIndex: this.depth,
        transition: 'opacity 1s ease-in-out',
        background,
        backgroundImage: this.imageSrc ? `url(${this.imageSrc})` : undefined,
        backgroundSize: this.backgroundSize,
        backgroundPosition: this.backgroundPosition,
        backgroundRepeat: this.backgroundRepeat
      };
    }
  
    // Render method for this background type
    render({ isActive, scrollPosition, sectionProgress }) {
      const style = this.getStyle(scrollPosition, sectionProgress);
      
      return {
        type: 'div',
        props: {
          className: `background-layer ${this.type}-layer`,
          style
        }
      };
    }
  }