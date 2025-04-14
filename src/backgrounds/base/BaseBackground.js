/**
 * BaseBackground - Abstract base class for all background types
 * With full section coverage support
 */
export default class BaseBackground {
  constructor({
    id,
    type = 'custom',
    depth = 0,
    opacity = 1,
    visible = true
  }) {
    this.id = id;
    this.type = type;
    this.depth = depth;
    this.opacity = opacity;
    this.visible = visible;
  }
 
  // Get style for the background to cover the entire section
  getStyle(scrollPosition, sectionProgress) {
    return {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      zIndex: this.depth,
      opacity: this.opacity,
      pointerEvents: 'none',
      display: this.visible ? 'block' : 'none'
    };
  }
 
  // Abstract render method that child classes must implement
  render(props) {
    throw new Error('render must be implemented by child class');
  }
 
  // Common methods for all background types
  setOpacity(opacity) {
    this.opacity = Math.max(0, Math.min(1, opacity));
  }
 
  setVisibility(visible) {
    this.visible = visible;
  }
}